"""Manual integration checks for v0.5 timing, build selection and backward compatibility."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).parent
html=(root/'index.html').read_text()
for f in ('renderer3d.js','combat-rules.js'):
    html=html.replace(f'<script src="{f}"></script>', '<script>'+ (root/f).read_text()+'</script>')
stub="<script>Object.defineProperty(window,'localStorage',{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}});</script>"
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,**({'executable_path':os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {}))
    page=browser.new_page(viewport={'width':1280,'height':800});errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_content(html.replace('<script>',stub+'<script>',1));page.get_by_text('ENTER THE HOLLOW').click()
    # Synchronous controlled simulation avoids dependence on headless frame rate.
    page.evaluate('''() => {p.cd.fill(0);enemies=[];spawn('brute',p.x+50,p.y);p.crit=0;cast(0,true);const e=enemies[0],hp=e.hp; if(e.hp!==hp||p.action.hit)throw Error('early hit');tickAction(.05);if(e.hp!==hp)throw Error('windup damage');tickAction(.08);if(e.hp>=hp||!p.action.hit)throw Error('missing contact');const after=e.hp;tickAction(.05);if(e.hp!==after)throw Error('duplicate hit');tickAction(.2);if(p.action)throw Error('recovery failed');}''')
    page.evaluate('''() => {p.cd.fill(0);cast(1,true);const e=enemies[0],hp=e.hp;cast(4,true);tickAction(.4);if(e.hp!==hp||p.action||p.buffer)throw Error('cancel failed');p.dodge=p.inv=0;p.cd.fill(0);cast(0,true);tickAction(.1);cast(2,true);if(!p.buffer)throw Error('missing buffer');tickAction(.2);if(p.action?.i!==2)throw Error('buffer execution failed');cancelAction();}''')
    page.locator('#gear').click();page.locator('#builds').click();assert page.locator('[data-variant="1:1"]').is_disabled();assert page.locator('[data-passive="precision"]').is_disabled();page.locator('#close').click()
    page.evaluate('p.level=5;stats();save()');page.locator('#gear').click();page.locator('#builds').click();page.locator('[data-variant="1:1"]').click();page.locator('[data-variant="3:1"]').click();page.locator('[data-passive="precision"]').click();page.locator('[data-passive="counter"]').click();page.locator('[data-passive="bulwark"]').click();assert page.evaluate('p.loadout.passives.length')==2
    page.locator('#close').click();assert page.locator('[data-skill="1"]').get_attribute('aria-label')=='Crescent Rush';page.evaluate('start(load())');assert page.evaluate('p.loadout.skills')==[1,0,1];assert page.evaluate('p.loadout.passives')==['precision','counter']
    # All class alternatives resolve with the expected independent action and valid cooldown.
    for k in ('Warden','Ranger','Arcanist'):
        page.evaluate('''k=>{start({kind:k,level:5,loadout:{skills:[1,1,1]}});for(let i=1;i<=3;i++){p.mp=p.maxmp;p.cd.fill(0);cast(i,true);if(p.action?.i!==i||!p.action.alt)throw Error('alternate missing');tickAction(1);if(p.action||p.cd[i]<=0)throw Error('alternate timing');}}''',k)
    page.evaluate('''() => {start({kind:'Warden',level:5});p.cd.fill(0);cast(5);damage(30);if(p.hp!==p.maxhp||p.style.value<18)throw Error('parry style');p.inv=0;damage(10);if(p.hp===p.maxhp||p.style.value>0)throw Error('damage penalty');}''')
    page.evaluate("""() => {start({kind:'Warden',level:5});enemies=[];spawn('boss',p.x+50,p.y);const e=enemies[0];e.timer=0;update(.01);if(e.pattern!=='cleave'||e.wind<=0)throw Error('cleave');e.wind=0;e.timer=0;update(.01);if(e.pattern!=='nova'||e.wind<=0)throw Error('nova');e.wind=0;e.timer=0;update(.01);if(e.pattern!=='sigil'||e.wind<=0)throw Error('sigil');const hp=p.hp;p.x=e.aimX+120;p.y=e.aimY;e.wind=.005;update(.01);if(p.hp!==hp)throw Error('sigil miss damaged player');p.x=e.x;p.y=e.y;e.pattern='nova';e.wind=.005;p.inv=0;update(.01);if(p.hp>=hp)throw Error('nova did not hit');p.cd.fill(0);p.inv=0;cast(4,true);const flow=p.style.value;damage(10);if(p.style.value<=flow||p.riposte<=0)throw Error('evade counter');const score=p.style.value;damage(10);if(p.style.value!==score)throw Error('duplicate evade reward');}""")
    assert not errors,errors
    print('PASS: anticipation, exactly-once contact, recovery, dodge cancellation, buffer, unlocks, passive cap, save migration, 9 skill alternatives, style scoring, boss patterns and perfect evade')
    browser.close()
