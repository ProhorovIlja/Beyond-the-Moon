"""Offline Chromium integration: real DOM, input events, mocked storage, fallback rendering.
Run manually with CHROMIUM_PATH=/usr/bin/chromium python test_precision.py.
No external network or scheduled work.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).parent
html=(root/'index.html').read_text()
for f in ('renderer3d.js','combat-rules.js'):
    html=html.replace(f'<script src="{f}"></script>', '<script>'+ (root/f).read_text()+'</script>')
stub="<script>Object.defineProperty(window,'localStorage',{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}});</script>"
html=html.replace('<script>',stub+'<script>',1)
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,**({'executable_path':os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {}))
    page=browser.new_page(viewport={'width':1280,'height':800});errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_content(html);page.get_by_text('ENTER THE HOLLOW').click();page.wait_for_function('mode==="play"');baseline=page.evaluate('localStorage.getItem(STORAGE)');assert baseline
    page.keyboard.press('Escape');page.get_by_text('Title screen',exact=True).click();page.locator('#practiceDummy').click();page.locator('#labfreeze').click();page.evaluate('p.crit=0')
    tick=page.evaluate('p.lab.ticks');before=page.evaluate('clock');page.wait_for_timeout(150);assert page.evaluate('p.lab.ticks')==tick and page.evaluate('clock')==before
    page.keyboard.press('c');assert page.evaluate('inputCommands.length')==1
    page.locator('#labstep').click();assert page.evaluate('p.action?.move==="launch"&&p.lab.ticks===%d&&p.z===0'%(tick+1))
    for _ in range(8): page.locator('#labstep').click()
    assert page.evaluate('p.z===1&&enemies[0].z===1&&p.action.launched')
    page.locator('#labstep').click();assert page.evaluate('Math.abs(p.z-enemies[0].z)<1e-8')
    # The command stores direction even if the key changes before stepping.
    page.keyboard.down('a');page.keyboard.press('Space');page.keyboard.up('a');page.keyboard.down('d');page.locator('#labstep').click();page.keyboard.up('d')
    assert page.evaluate('p.dodge>0&&Math.abs(Math.abs(p.angle)-Math.PI)<1e-8&&p.z===0')
    # Reset and freeze behavior never writes practice progress to the normal character.
    page.locator('#labreset').click();assert page.evaluate('p.lab.damage===0&&!p.lab.frozen');page.locator('#labfreeze').click()
    page.evaluate('''() => {hitstop=0;capturePresentation();const e=enemies[0];const x=e.x,oldCam=cam.x;e.x+=20;cam.x+=10;const frozen=p.lab.frozen;p.lab.frozen=false;const v=makePresentation(.5);p.lab.frozen=frozen;if(v.p!==p||Math.abs(v.enemies[0].x-(x+10))>1e-8||Math.abs(v.cam.x-(oldCam+5))>1e-8||e.x!==x+20)throw Error('interpolation affected simulation');e.x=x;cam.x=oldCam;resetPresentation()}''')
    # Rendering, particles and camera shake must not consume gameplay RNG.
    page.evaluate('''() => {let calls=0,random=Math.random;Math.random=()=>{calls++;return .5};try{shake=8;effect(p.x,p.y,'ring');for(let i=0;i<5;i++)render();if(calls!==0)throw Error('presentation consumed gameplay RNG');}finally{Math.random=random}}''')
    page.locator('#labfreeze').click();page.wait_for_function('!p.lab.frozen');page.wait_for_timeout(450);assert 'CPU p95' in page.locator('#labperf').inner_text()
    page.keyboard.press('Escape');page.get_by_text('Title screen',exact=True).click();assert page.evaluate('localStorage.getItem(STORAGE)')==baseline
    page.locator('#resume').click();assert page.evaluate('!p.practice&&p.kind==="Warden"');assert page.evaluate('localStorage.getItem(STORAGE)')==baseline
    # Exercise the actual new target selector and live Shade sparring controls.
    page.keyboard.press('Escape');page.get_by_text('Title screen',exact=True).click();page.locator('#practiceDummy').click()
    page.locator('#labtarget').select_option('wraith');assert page.evaluate('enemies[0].type==="wraith"&&enemies[0].dummy')
    page.locator('#labtarget').select_option('shade-spar');assert page.evaluate('enemies[0].type==="shade"&&enemies[0].spar&&!enemies[0].dummy')
    page.locator('#labfreeze').click();page.evaluate('enemies[0].timer=0');page.locator('#labstep').click();assert page.evaluate('enemies[0].wind>0')
    page.evaluate('p.y+=80;enemies[0].wind=1/120');page.locator('#labstep').click();assert page.evaluate('p.lab.taken===0&&enemies[0].x===enemies[0].dashX')
    page.locator('#labreset').click();assert page.locator('#labtarget').input_value()=='shade-spar';assert page.evaluate('p.lab.taken===0&&!p.lab.frozen')
    page.keyboard.press('Escape');page.get_by_text('Title screen',exact=True).click();assert page.evaluate('localStorage.getItem(STORAGE)')==baseline
    # Ranged pressure is a real committed projectile attack, not a melee-only chase.
    page.evaluate('''() => {start({kind:'Ranger',level:5},true,'boss');let e=enemies[0];e.timer=0;update(1/60);if(e.pattern!=='volley'||e.wind<=0)throw Error('missing ranged pressure');const angle=e.attackAngle;p.x+=80;update(1/60);if(e.attackAngle!==angle)throw Error('volley tracked player after tell');e.wind=1/120;update(1/60);if(shots.filter(s=>s.enemy).length!==5)throw Error('volley count');e.timer=0;update(1/60);if(e.pattern!=='sigil')throw Error('missing ranged sigil');}''')
    # A scripted, real simulation boss fight with no direct hurt(), altered stats or enemy mutations.
    result=page.evaluate('''() => {start({kind:'Ranger',level:5},true,'boss');let ticks=0;for(;ticks<7200&&mode==='play';ticks++){const e=enemies[0];if(!e)break;const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);const radial=Math.max(-.8,Math.min(.8,(235-d)/55));let vx=(-dy+dx*radial)/Math.max(1,d),vy=(dx+dy*radial)/Math.max(1,d);if(Math.abs(p.x)>bounds.x-120&&Math.sign(vx)===Math.sign(p.x))vx=-Math.sign(p.x);if(Math.abs(p.y)>bounds.y-120&&Math.sign(vy)===Math.sign(p.y))vy=-Math.sign(p.y);joy.x=vx;joy.y=vy;if(hitstop<=0){if(e.wind>0&&e.wind<.065&&d<160){if(p.cd[5]<=0)cast(5,true);else if(p.cd[4]<=0)cast(4,true)}if(p.cd[3]<=0)cast(3,true);else if(p.cd[1]<=0)cast(1,true);else if(p.cd[0]<=0)cast(0,true)}simulationTick(1/60)}joy.x=joy.y=0;return {mode,damage:p.run.bossDamage,ticks,actions:p.run.bossActions.size,bossDefeated:p.run.bossDefeated}}''')
    print('Scripted boss result:',result)
    assert result['bossDefeated'] and result['mode']=='won' and result['damage']==0, result
    assert page.evaluate('localStorage.getItem(STORAGE)')==baseline
    mobile=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1);mobile.on('pageerror',lambda e: errors.append(str(e)));mobile.set_content(html);mobile.get_by_text('Training grounds',exact=True).tap();mobile.locator('#labfreeze').tap();mobile.locator('[data-skill="6"]').tap();mobile.locator('#labstep').tap();assert mobile.evaluate('p.action?.move==="launch"');assert mobile.locator('[data-skill="7"]').is_visible()
    assert not errors,errors
    print('PASS: real input/step/freeze, aligned launch, sampled dodge, render snapshot isolation, diagnostics, mocked save restore, scripted no-hit boss, touch launch')
    browser.close()
