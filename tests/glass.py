"""Glass appearance regressions, using the real UI and mocked extension APIs.

Run: python tests/glass.py
Optional: CHROMIUM_EXECUTABLE=/path/to/chromium UI_SCREENSHOT_DIR=/tmp/previews
No remote site, external assets, real Chrome extension, or VM is contacted.
"""
from pathlib import Path
import os
import shutil
from playwright.sync_api import sync_playwright, expect
from panel import source_html, on_screen, open_settings

SURFACES = ['.settings-button', '.target-row', '.editor-card', '.settings-card', '.stop-button']
THEMES = ['light', 'dark']
SIZES = [(360, 310), (360, 300), (320, 280), (280, 260), (390, 340), (420, 430)]


def style(page, selector, prop):
    return page.locator(selector).first.evaluate('(el, prop) => getComputedStyle(el)[prop]', prop)


def run():
    with sync_playwright() as pw:
        executable = os.environ.get('CHROMIUM_EXECUTABLE') or shutil.which('chromium') or shutil.which('chromium-browser')
        browser = pw.chromium.launch(executable_path=executable, headless=True, args=['--no-sandbox'])
        print('Chromium version: ' + browser.version)
        errors = []
        requests = []

        def new_page(theme='light', size=(360, 310), fallback=False):
            page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, color_scheme='light')
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('request', lambda req: requests.append(req.url))
            page.evaluate("history.replaceState(null, '', 'about:blank?popup=1')")
            html = source_html({'settings': {'version': 7, 'delay': 10, 'countdown': 5, 'theme': theme}})
            if fallback:
                # Exercise the actual fallback declaration block in a blur-capable browser.
                # This simulates the feature-query branch, not an older browser engine.
                html = html.replace('@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))', '@supports (display: block)')
            page.set_content(html)
            expect(page.locator('#details')).not_to_have_text('Searching for ACI tabs…')
            page.wait_for_function("document.querySelector('#popout').hidden")
            return page

        # Translucency applies to backgrounds, not to the foreground text as a whole.
        for theme in THEMES:
            page = new_page(theme)
            page.locator('#command').fill('Get-Service | Select-Object -First 5')
            expect(page.locator('#start')).to_be_enabled()
            assert page.evaluate("CSS.supports('backdrop-filter', 'blur(18px)')")
            for selector in SURFACES:
                assert 'blur(18px)' in style(page, selector, 'backdropFilter'), (theme, selector)
                assert style(page, selector, 'backgroundColor').startswith('rgba('), (theme, selector)
            assert style(page, '.editor-card', 'opacity') == '1'
            assert style(page, '#command', 'opacity') == '1'
            assert style(page, 'body', 'backgroundImage') != 'none'
            assert style(page, 'option', 'backgroundColor').startswith('rgb(')
            assert style(page, '#command', 'animationName') == 'none'
            assert style(page, '#command', 'backgroundColor') == 'rgba(0, 0, 0, 0)'
            page.locator('#settings-toggle').focus()
            assert style(page, '#settings-toggle', 'outlineStyle') == 'solid'
            assert style(page, '#settings-toggle', 'outlineWidth') == '2px'
            assert not page.evaluate("sent.some(m=>m.type==='start')")
            page.close()

        # Automatic appearance follows the OS; manual light/dark continues to override it.
        auto = new_page('system')
        assert style(auto, 'html', 'colorScheme') == 'light'
        auto.emulate_media(color_scheme='dark')
        assert style(auto, 'html', 'colorScheme') == 'dark'
        open_settings(auto)
        auto.locator('#theme').select_option('light')
        assert style(auto, 'html', 'colorScheme') == 'light'
        auto.locator('#theme').select_option('dark')
        auto.emulate_media(color_scheme='light')
        assert style(auto, 'html', 'colorScheme') == 'dark'
        auto.locator('#settings-done').click()
        assert not auto.evaluate("sent.some(m=>m.type==='start')")
        auto.close()

        # All existing compact sizes in both themes, in normal, block, and Settings views.
        for theme in THEMES:
            for size in SIZES:
                page = new_page(theme, size)
                for source in ('example', 'first\n\nlast\n'):
                    page.locator('#command').fill(source)
                    expect(page.locator('#start')).to_be_enabled()
                    for selector in ('#start', '#stop', '#settings-toggle'):
                        on_screen(page, selector)
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                    assert page.locator('#typing-view').evaluate('(el)=>el.scrollWidth <= el.clientWidth')
                open_settings(page)
                page.locator('#help summary').scroll_into_view_if_needed()
                for selector in ('#settings-done', '#stop', '#settings-toggle'):
                    on_screen(page, selector)
                assert page.locator('#settings-view').evaluate('(el)=>el.scrollWidth <= el.clientWidth')
                page.keyboard.press('Escape')
                expect(page.locator('#command')).to_have_value('first\n\nlast\n')
                page.close()

        # Reduced transparency uses actual emulated OS media, not a separate app setting.
        for theme in THEMES:
            page = new_page(theme)
            cdp = page.context.new_cdp_session(page)
            cdp.send('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-transparency', 'value': 'reduce'}]})
            assert page.evaluate("matchMedia('(prefers-reduced-transparency: reduce)').matches")
            assert style(page, 'body', 'backgroundImage') == 'none'
            page.wait_for_function("selectors => selectors.every(s => getComputedStyle(document.querySelector(s)).backgroundColor.startsWith('rgb('))", arg=SURFACES)
            for selector in SURFACES:
                assert style(page, selector, 'backdropFilter') == 'none'
                assert style(page, selector, 'backgroundImage') == 'none'
                assert style(page, selector, 'backgroundColor').startswith('rgb('), (theme, selector, style(page, selector, 'backgroundColor'))
            page.locator('#command').fill('still usable')
            expect(page.locator('#start')).to_be_enabled()
            open_settings(page)
            page.locator('#theme').scroll_into_view_if_needed()
            assert style(page, '#theme', 'backgroundColor').startswith('rgb(')
            page.locator('#settings-done').click()
            expect(page.locator('#command')).to_have_value('still usable')
            page.close()

        for theme in THEMES:
            page = new_page(theme)
            page.emulate_media(reduced_motion='reduce')
            assert style(page, '#start', 'transitionDuration') == '0s'
            assert style(page, '#start', 'animationName') == 'none'
            cdp = page.context.new_cdp_session(page)
            cdp.send('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-contrast', 'value': 'more'}]})
            assert page.evaluate("matchMedia('(prefers-contrast: more)').matches")
            assert style(page, '.editor-card', 'backdropFilter') == 'none'
            assert style(page, '.editor-card', 'backgroundColor').startswith('rgb(')
            page.emulate_media(forced_colors='active')
            assert page.evaluate("matchMedia('(forced-colors: active)').matches")
            assert style(page, '.editor-card', 'backdropFilter') == 'none'
            assert style(page, '.editor-card', 'boxShadow') == 'none'
            page.locator('#command').fill('accessible controls')
            expect(page.locator('#start')).to_be_enabled()
            page.locator('#settings-toggle').focus()
            assert style(page, '#settings-toggle', 'outlineStyle') == 'solid'
            open_settings(page)
            on_screen(page, '#settings-done')
            on_screen(page, '#stop')
            page.close()

            fallback = new_page(theme, fallback=True)
            for selector in SURFACES:
                assert style(fallback, selector, 'backgroundColor').startswith('rgb(')
                assert style(fallback, selector, 'backgroundImage') == 'none'
            fallback.close()

        # Screenshots: actual packaged UI with simulated VM data. No asset generation.
        destination = os.environ.get('UI_SCREENSHOT_DIR')
        if destination:
            destination = Path(destination)
            destination.mkdir(parents=True, exist_ok=True)
            for theme in THEMES:
                page = new_page(theme)
                page.locator('#command').fill('Get-Service | Select-Object -First 5')
                expect(page.locator('#start')).to_be_enabled()
                page.evaluate('document.activeElement.blur()')
                page.wait_for_timeout(180)  # Let only the CSS hover/focus transition settle.
                page.screenshot(path=str(destination / f'glass-{theme}.png'))
                open_settings(page)
                page.locator('#settings-view').evaluate('(el)=>el.scrollTop=0')
                page.evaluate('document.activeElement.blur()')
                page.mouse.move(0, 0)
                page.wait_for_timeout(180)
                page.screenshot(path=str(destination / f'glass-settings-{theme}.png'))
                page.locator('#settings-done').click()
                page.locator('#command').fill('Session notes\n\nConnection checked.\nReady for the next step.')
                expect(page.locator('#start')).to_be_enabled()
                page.evaluate('document.activeElement.blur()')
                page.mouse.move(0, 0)
                page.wait_for_timeout(180)
                page.screenshot(path=str(destination / f'glass-block-{theme}.png'))
                page.close()

        assert not errors, errors
        assert not [url for url in requests if url.startswith(('http:', 'https:'))], requests
        browser.close()
        print('PASS: Glass surfaces in light/dark; opaque foreground text/native options; system/manual themes; keyboard focus; six compact sizes in both themes; Settings draft retention; reduced transparency/motion; increased contrast; forced colors; simulated no-blur fallback branch; no unexpected HTTP requests or page errors. Extension APIs are mocked; no live VM testing.')


if __name__ == '__main__':
    run()
