"""Manual browser integration test for v0.3. Run with CHROMIUM_PATH if needed."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).parent
with sync_playwright() as pw:
    opts={'headless':True}
    if os.getenv('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
    browser=pw.chromium.launch(**opts);page=browser.new_page(viewport={'width':1280,'height':800});errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
    html=(root/'index.html').read_text()
    for f in ('renderer3d.js','combat-rules.js'):html=html.replace(f'<script src="{f}"></script>', '<script>'+ (root/f).read_text()+'</script>')
    page.set_content(html.replace('<script>', "<script>Object.defineProperty(window,'localStorage',{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}});</script><script>",1));page.get_by_text('ENTER THE HOLLOW').click()
    page.evaluate('cast(5);damage(30);');assert page.evaluate('p.hp===p.maxhp&&p.riposte>0&&p.parry===0')
    page.evaluate('p.inv=0;damage(10)');assert page.evaluate('p.hp<p.maxhp')
    page.evaluate("p.points=2;p.materials=20;p.inventory=BTMRules.migrateItems([{id:'s',name:'Test blade',slot:'weapon',rarity:'rare',power:8,hp:0},{id:'r',name:'Test relic',slot:'relic',rarity:'common',power:3,hp:5}]);")
    page.locator('#gear').click();page.locator('[data-equip="s"]').click();assert page.evaluate('p.slots.weapon==="s"')
    page.locator('[data-temper="s"]').click();assert page.evaluate('p.inventory.find(x=>x.id==="s").rank===1&&p.materials===16')
    page.locator('[data-salvage="r"]').click();assert page.evaluate('p.inventory.length===1&&p.materials===18')
    page.locator('[data-mastery="strike"]').click();assert page.evaluate('p.mastery.strike===1&&p.points===1')
    page.locator('#respec').click();assert page.evaluate('p.mastery.strike===0&&p.points===2')
    page.locator('[data-mastery="guard"]').click();page.locator('#close').click();page.evaluate('start(load())');assert page.evaluate('p.mastery.guard===1&&p.slots.weapon==="s"&&p.materials===18&&p.inventory[0].rank===1')
    assert not errors,errors
    print('PASS: timed parry, missed parry damage, gear slots, tempering, salvage, free mastery refund, mocked localStorage restore')
    browser.close()
