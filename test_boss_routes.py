"""One-shot Chromium no-damage route regression. Seeded RNG; no stat or damage injection.
Uses actual combat commands, movement, fixed ticks and a mocked storage origin.
Not a human-playtest or proof of all possible encounter states.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).parent;html=(root/'index.html').read_text()
for f in ('renderer3d.js','combat-rules.js'):html=html.replace(f'<script src="{f}"></script>', '<script>'+ (root/f).read_text()+'</script>')
html=html.replace('<script>',"<script>Object.defineProperty(window,'localStorage',{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}});</script><script>",1)
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,**({'executable_path':os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {}));p=b.new_page();errors=[];p.on('pageerror',lambda e: errors.append(str(e)));p.set_content(html)
 js='''({kind,seed})=>{const oldRandom=Math.random;let rnd=seed>>>0;Math.random=()=>{rnd=(Math.imul(rnd,1664525)+1013904223)>>>0;return rnd/4294967296};try{start({kind,level:5},true,'boss');let ticks=0,commands=0;for(;ticks<7200&&mode==='play';ticks++){const e=enemies[0];if(!e)break;const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy),desired=kind==='Warden'?85:kind==='Arcanist'?205:235;const radial=Math.max(-1,Math.min(1,(desired-d)/45));let vx=(-dy+dx*radial*1.6)/Math.max(1,d),vy=(dx+dy*radial*1.6)/Math.max(1,d);if(d>desired+45){vx=-dx/d;vy=-dy/d}if(e.wind>0&&e.pattern==='nova'&&d<180){vx=dx/Math.max(1,d);vy=dy/Math.max(1,d)}if(Math.abs(p.x)>bounds.x-120&&Math.sign(vx)===Math.sign(p.x))vx=-Math.sign(p.x);if(Math.abs(p.y)>bounds.y-120&&Math.sign(vy)===Math.sign(p.y))vy=-Math.sign(p.y);joy.x=vx;joy.y=vy;if(hitstop<=0){const threat=e.wind>0&&e.wind<.065&&((e.pattern==='cleave'&&d<130)||(e.pattern==='nova'&&d<165)||(e.pattern==='sigil'&&Math.hypot(p.x-e.aimX,p.y-e.aimY)<95));if(threat){if(p.cd[5]<=0)requestCast(5,true);else if(p.cd[4]<=0)requestCast(4,true)}else if(p.cd[3]<=0&&(kind==='Ranger'||d<250))requestCast(3,true);else if(p.cd[1]<=0&&(kind==='Ranger'||d<(kind==='Warden'?155:195)))requestCast(1,true);else if(p.cd[0]<=0&&(kind!=='Warden'||d<118))requestCast(0,true);commands++}simulationTick(1/60)}joy.x=joy.y=0;return {kind,seed,mode,damage:p.run.bossDamage,ticks,actions:p.run.bossActions.size,bossDefeated:p.run.bossDefeated}}finally{Math.random=oldRandom}}'''
 for k in ['Warden','Ranger','Arcanist']:
  for seed in [11,33,99]:
   result=p.evaluate(js,{'kind':k,'seed':seed});print(result);assert result['mode']=='won' and result['bossDefeated'] and result['damage']==0 and result['actions']>=4,result
 assert p.evaluate('localStorage.getItem(STORAGE)') is None
 assert not errors,errors
 print('PASS: all three classes, three seeded no-damage boss routes each; actual queued commands, no injected damage, no progression writes')
 b.close()
