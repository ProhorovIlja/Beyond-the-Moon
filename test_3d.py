"""Manual browser integration test. Install playwright and Chromium first."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).parent
with sync_playwright() as pw:
    opts=dict(headless=True,args=['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    if os.getenv('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
    browser=pw.chromium.launch(**opts)
    errors=[]
    page=browser.new_page(viewport={'width':1280,'height':800})
    page.on('pageerror',lambda e: errors.append(str(e)))
    html=(root/'index.html').read_text().replace('<script src="renderer3d.js"></script>', '<script>'+ (root/'renderer3d.js').read_text()+'</script>');html=html.replace('<script src="combat-rules.js"></script>', '<script>'+ (root/'combat-rules.js').read_text()+'</script>');stub="<script>Object.defineProperty(window,'localStorage',{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}});</script>";html=html.replace('<script>',stub+'<script>',1);page.set_content(html);page.wait_for_function('typeof window.BTM3D!=="undefined"');gpu=page.evaluate('BTM3D.available');
    if gpu: page.wait_for_function('BTM3D.active')
    else: print('SKIP GPU: WebGL2 unavailable; testing 2D fallback')
    page.get_by_text('ENTER THE HOLLOW').click();page.wait_for_function('enemies.length===6');page.wait_for_timeout(300)
    x=page.evaluate('p.x');page.keyboard.down('d');page.wait_for_timeout(800);page.keyboard.up('d');assert page.evaluate('p.x')>x+15
    page.keyboard.press('1');page.wait_for_function('p.cd[1]>0')
    page.keyboard.press('Space');page.wait_for_function('p.cd[4]>0')
    if gpu:
        page.locator('#graphics').click();page.wait_for_function('!BTM3D.active');page.locator('#graphics').click();page.wait_for_function('BTM3D.active')
    for phase in (2,3):
        page.evaluate('enemies.forEach(e=>hurt(e,10000))');page.wait_for_function(f'phase==={phase}',timeout=20000)
    page.evaluate('enemies.forEach(e=>hurt(e,10000))');page.wait_for_function("mode==='won'",timeout=20000)
    assert page.evaluate('p.clears')==1
    page.evaluate('mode="menu";$("start").hidden=false;$("dialog").hidden=true;$("resume").hidden=false');page.get_by_text('Continue',exact=True).click();assert page.evaluate('p.clears')==1
    for k in ['Ranger','Arcanist']:
        page.evaluate('selected='+repr(k)+';start(null);for(let i=0;i<4;i++){p.mp=p.maxmp;cast(i,true);tickAction(1)}');assert page.evaluate('p.cd.slice(0,4).every(x=>x>0)')
    mobile=browser.new_page(viewport={'width':915,'height':411},is_mobile=True,has_touch=True,device_scale_factor=1)
    mobile.on('pageerror',lambda e: errors.append(str(e)));mobile.set_content(html);mobile.get_by_text('ENTER THE HOLLOW').tap();mobile.wait_for_function('typeof window.BTM3D!=="undefined"');assert mobile.locator('#stick').is_visible();mobile.locator('[data-skill="0"]').tap();mobile.wait_for_function('p.cd[0]>0')
    assert not errors,errors
    print('PASS: keyboard movement, cast, dodge, boss progression, mocked storage restore, class abilities and touch input; GPU='+str(gpu))
    browser.close()
