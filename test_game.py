from pathlib import Path
import os
from playwright.sync_api import sync_playwright

# Run manually: pip install playwright; playwright install chromium; python test_game.py
with sync_playwright() as pw:
    opts = {'headless': True}
    if os.environ.get('CHROMIUM_PATH'):
        opts['executable_path'] = os.environ['CHROMIUM_PATH']
    browser = pw.chromium.launch(**opts)
    page = browser.new_page(viewport={'width': 1280, 'height': 800})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    html = Path(__file__).with_name('index.html').read_text(encoding='utf-8')
    storage_stub = "<script>Object.defineProperty(window,'localStorage',{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}});</script>"
    page.set_content(html.replace('<script>', storage_stub+'<script>', 1))
    page.get_by_text('ENTER THE HOLLOW').click()
    page.wait_for_timeout(500)
    assert page.evaluate('mode') == 'play'
    assert page.evaluate('enemies.length') == 6
    x = page.evaluate('p.x')
    page.keyboard.down('d')
    page.wait_for_timeout(450)
    page.keyboard.up('d')
    assert page.evaluate('p.x') > x+20
    page.keyboard.press('Space')
    page.wait_for_timeout(100)
    assert page.evaluate('p.cd[4]') > 0
    page.keyboard.press('1')
    page.wait_for_timeout(100)
    assert page.evaluate('p.cd[1]') > 0
    page.get_by_role('button', name='Gear', exact=True).click()
    assert page.get_by_text('Moonbound inventory').is_visible()
    page.get_by_text('Return', exact=True).click()
    assert page.evaluate('mode') == 'play'
    # Simulated kills verify progression logic, not combat balance.
    for phase in (2, 3):
        page.evaluate('enemies.forEach(e=>hurt(e,10000))')
        page.wait_for_function(f'phase==={phase}', timeout=8000)
    page.evaluate('enemies.forEach(e=>hurt(e,10000))')
    page.wait_for_function("mode==='won'", timeout=8000)
    assert page.evaluate('p.clears') == 1
    assert page.evaluate('p.inventory.some(i=>i.rarity==="legendary")')
    page.evaluate('mode="menu";$("start").hidden=false;$("dialog").hidden=true;$("resume").hidden=false')
    page.get_by_text('Continue', exact=True).click()
    assert page.evaluate('p.clears') == 1
    assert page.evaluate('p.level') >= 2
    for k in ['Ranger', 'Arcanist']:
        page.evaluate('selected='+repr(k)+';start(null);cast(0,true);cast(1,true);cast(2,true);cast(3,true)')
        page.wait_for_timeout(100)
        assert page.evaluate('p.cd.slice(0,4).every(x=>x>0)')
    mobile = browser.new_page(viewport={'width':915,'height':411}, is_mobile=True, has_touch=True, device_scale_factor=2)
    mobile.on('pageerror', lambda e: errors.append(str(e)))
    mobile.set_content(html.replace('<script>', storage_stub+'<script>', 1))
    mobile.get_by_text('ENTER THE HOLLOW').tap()
    mobile.wait_for_timeout(200)
    assert mobile.locator('#stick').is_visible()
    mobile.locator('[data-skill="0"]').tap()
    assert mobile.evaluate('p.cd[0]') > 0
    assert not errors, errors
    print('PASS: startup, movement, dodge, skills, inventory, encounter progression, boss reward, mocked storage restore, class abilities and touch UI')
    browser.close()
