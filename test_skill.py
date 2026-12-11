"""Manual browser integration: execution scoring, feat gates, trial isolation.
Controlled simulation checks state transitions, not a human skill playthrough.
"""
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
    page.evaluate('''() => {enemies=[];p.cd.fill(0);p.angle=0;cast(0,true);tickAction(1);if(p.combo!==0||p.style.value!==0)throw Error('whiff credited');spawn('brute',p.x+50,p.y);spawn('brute',p.x+55,p.y);p.cd.fill(0);cast(0,true);tickAction(1);if(p.combo!==1||p.style.value!==5)throw Error('multi-target score inflation');const old=p.style.value;styleEvent('mark',10);styleEvent('basic',5);if(p.style.value-old>=15)throw Error('repeat detection bypass');}''')
    page.evaluate('''() => {let f=BTMFeats.restore({earned:['bad'],title:'bad'}),r=BTMFeats.run();if(f.earned.length||f.title!==null||BTMFeats.finish(f,r).length)throw Error('invalid restore or unfinished award');r.bossDefeated=true;r.bossSlots=new Set([0,1,3]);r.bossActions=new Set([1,2,3,4]);r.bossParry=r.bossEvade=r.bossResonance=1;r.bossStyle=95;if(BTMFeats.evaluate(r,false).includes('virtuoso')||!BTMFeats.evaluate(r,true).includes('virtuoso'))throw Error('trial exclusive');r.bossDamage=1;if(BTMFeats.evaluate(r,true).includes('flawless'))throw Error('damage ignored');}''')
    page.evaluate('''() => {p.level=20;p.gold=999;p.materials=123;p.points=17;p.clears=9;p.inventory=[{id:'a',slot:'weapon',power:999,hp:0,crit:0,rarity:'legendary',rank:0,name:'Test'}];p.slots.weapon='a';stats();save();window.baseline=load();start(load(),true);if(!p.trial||p.level!==5||p.damage>=100||enemies.length!==1||enemies[0].type!=='boss'||p.inventory.length)throw Error('trial not standardized');if(JSON.stringify(load())!==JSON.stringify(window.baseline))throw Error('trial overwrote main character');inventory();if(mode!=='play')throw Error('trial loadout mutable');}''')
    page.evaluate('''() => {let e=enemies[0];p.cd.fill(0);cast(5);damage(30,e);p.inv=0;p.parry=0;p.cd.fill(0);cast(4);damage(30,e);damage(30,e);if(p.run.bossParry!==1||p.run.bossEvade!==1)throw Error('defense credit');p.dodge=p.inv=0;const hit=(id,i,tag)=>hurt(e,10,tag,false,{id,i,next:1,scored:new Set()});hit(1,0,'basic');hit(2,1,'mark');hit(3,3,'burst');hit(4,0,'basic');p.run.bossStyle=95;hurt(e,10000);if(p.inventory.length||p.gold!==0||p.level!==5||p.xp!==0)throw Error('trial leaked loot or xp');complete();const s=load();if(!s.feats.earned.includes('virtuoso'))throw Error('mastery not awarded');for(const k of Object.keys(window.baseline))if(k!=='feats'&&JSON.stringify(s[k])!==JSON.stringify(window.baseline[k]))throw Error('main character changed: '+k);const wins=s.feats.victories;complete();if(load().feats.victories!==wins)throw Error('duplicate victory');start(load());stats();window.damageBefore=p.damage;}''')
    page.locator('#gear').click();page.locator('#feats').click();page.locator('[data-feat="virtuoso"]').click();assert page.evaluate("p.feats.title==='virtuoso'&&p.damage===window.damageBefore")
    page.locator('#close').click();page.evaluate('start(load())');assert page.evaluate("p.feats.title==='virtuoso'")
    assert not errors,errors
    print('PASS: whiff and multi-hit scoring, repetition, achievement gates, standardized trial, defense dedupe, no reward leakage, title independence, mocked persistence')
    browser.close()
