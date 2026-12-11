"""Manual browser integration test for v0.4 presentation and appearance."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).parent
html=(root/'index.html').read_text()
for f in ('renderer3d.js','combat-rules.js'):
    html=html.replace(f'<script src="{f}"></script>', '<script>'+ (root/f).read_text()+'</script>')
stub="<script>Object.defineProperty(window,'localStorage',{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}});</script>"
with sync_playwright() as pw:
    opts={'headless':True}
    if os.getenv('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
    browser=pw.chromium.launch(**opts);page=browser.new_page(viewport={'width':1280,'height':800});errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_content(html.replace('<script>',stub+'<script>',1));page.get_by_text('ENTER THE HOLLOW').click()
    assert page.evaluate('p.appearance.helmet')=='Sentinel'
    page.locator('#gear').click();assert page.locator('[data-helmet="Halo"]').is_disabled();stats=page.evaluate('[p.damage,p.maxhp,p.crit]')
    page.locator('[data-helmet="Hood"]').click();page.locator('[data-dye="armor"]').nth(2).click();page.locator('[data-dye="trim"]').nth(1).click()
    assert page.evaluate('p.appearance')=={'helmet':'Hood','armor':'#a88758','trim':'#e5bd70'}
    assert page.evaluate('[p.damage,p.maxhp,p.crit]')==stats
    page.locator('#close').click();page.evaluate('p.clears=3;save();start(load())');page.locator('#gear').click();page.locator('[data-helmet="Halo"]').click();page.locator('#close').click();page.evaluate('start(load())');assert page.evaluate('p.appearance.helmet')=='Halo'
    assert page.evaluate('BTMStyle.appearance({helmet:"Halo",armor:"bad"},0).helmet')=='Sentinel'
    page.locator('#settings').click();page.locator('#setting-music').fill('25');page.locator('#setting-motion').fill('0');page.locator('#setting-particles').fill('0');assert page.evaluate('presentation.music===.25&&presentation.motion===0&&presentation.particles===0');assert page.evaluate('readStyleSettings().music')==.25
    page.locator('#close').click();page.locator('#sound').click();assert page.evaluate('score.enabled');page.wait_for_timeout(800);page.locator('#sound').click();assert not page.evaluate('score.enabled')
    assert not errors,errors
    print('PASS: cosmetic unlock gates, dye selection, stat independence, mocked save restore, presentation preferences and sound toggle')
    browser.close()
