/* Beyond the Moon: deterministic combat and equipment rules; no DOM dependencies. */
(function(root){'use strict';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const count=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0;
const slotsList=['weapon','armor','relic'];
const tier={common:1,rare:2,epic:3,legendary:5};
function mastery(v={}){return {strike:count(v?.strike),guard:count(v?.guard),flow:count(v?.flow)}}
function slots(v,legacy){return {weapon:v?.weapon||null,armor:v?.armor||null,relic:v?.relic||(!v?legacy:null)||null}}
function migrateItems(items){return (Array.isArray(items)?items:[]).filter(i=>i&&typeof i.id==='string').map(i=>({...i,slot:slotsList.includes(i.slot)?i.slot:'relic',rank:clamp(count(i.rank),0,3),power:count(i.power),hp:count(i.hp),crit:clamp(Number(i.crit)||0,0,.2)}))}
function gearStats(items,sl){let g={power:0,hp:0,crit:0};for(const k of slotsList){let i=items.find(i=>i.id===sl?.[k]&&i.slot===k);if(i){g.power+=i.power;g.hp+=i.hp;g.crit+=i.crit||0}}return g}
function temperCost(i){return (tier[i.rarity]||1)*(count(i.rank)+1)*2}
function temper(p,i){let c=temperCost(i);if(i.rank>=3||p.materials<c||!p.inventory.includes(i))return false;p.materials-=c;i.rank++;if(i.slot==='weapon')i.power+=2;else if(i.slot==='armor')i.hp+=7;else{i.power++;i.hp+=2;i.crit=Math.min(.2,i.crit+.005)}return true}
function salvage(p,id){let i=p.inventory.find(x=>x.id===id);if(!i||Object.values(p.slots).includes(id))return false;p.materials+=(tier[i.rarity]||1)*2+count(i.rank);p.inventory=p.inventory.filter(x=>x.id!==id);return true}
function poiseLimit(e){return e.type==='boss'?125:e.type==='brute'?70:45}
function impact(e,{dmg,tag='basic',finisher=false,critChance=.12,random=1}){let reaction=tag==='burst'&&e.markTime>0,crit=random<critChance,wasStaggered=e.stagger>0;let damage=Math.max(0,Math.round(dmg*(crit?1.65:1)*(reaction?1.4:1)*(wasStaggered?1.25:1)));if(tag==='mark'){e.mark=1;e.markTime=5}if(reaction){e.mark=e.markTime=0}let broken=false;if(!wasStaggered&&!(e.staggerLock>0)){e.poise=(e.poise||0)+(tag==='control'?28:tag==='burst'?30:tag==='mark'?16:9)+(finisher?14:0)+(reaction?15:0);if(e.poise>=poiseLimit(e)){e.poise=0;e.stagger=e.type==='boss'?1.6:1.15;e.staggerLock=e.type==='boss'?7:2.7;broken=true}}return {damage,crit,reaction,broken}}
function tickEnemy(e,dt){e.markTime=Math.max(0,(e.markTime||0)-dt);e.stagger=Math.max(0,(e.stagger||0)-dt);e.staggerLock=Math.max(0,(e.staggerLock||0)-dt);e.poise=Math.max(0,(e.poise||0)-dt*2)}
function stick(x,y){let mag=Math.hypot(x,y);if(mag<=.18)return {x:0,y:0};let m=clamp((mag-.18)/.82,0,1);return {x:x/mag*m,y:y/mag*m}}
function createActionRules(classes){
const variants={Warden:[['Moonfall','☾',24,0,3.8],['Crescent Rush','➤',24,0,4.2],['Aegis','◈',28,0,8],['Iron Reversal','◇',25,0,7],['Starbreak','✧',42,0,11],['Rift Cleaver','⚔',40,0,10]],Ranger:[['Volley','⟡',22,0,3.2],['Ricochet Fan','✦',22,0,4],['Snare','⊕',22,0,7],['Shadowstep','⇢',20,0,6],['Starshot','✧',42,0,10],['Astral Barrage','☄',40,0,11]],Arcanist:[['Nova','☉',28,0,3.5],['Comet Lance','➶',26,0,4],['Ward','◈',24,0,8],['Gravity Well','⊕',28,0,7],['Eclipse','☾',50,0,11],['Rift Beam','✧',45,0,10]]};
const descriptions={Warden:['Circular mark','Forward dash and focused mark','Shield and heal','Brief shield and control strike','Wide resonance burst','Focused heavy resonance cleave'],Ranger:['Spread of marked arrows','Three piercing marked arrows','Slow and control field','Retreat and slow nearby enemies','Piercing resonance shot','Five-shot resonance fan'],Arcanist:['Wide mark blast','Piercing focused mark projectile','Shield and heal','Pull enemies and apply control','Large resonance burst','Long piercing resonance ray']};
const passives=[['precision','Keen Edge','+8% crit chance, −8% base damage'],['bulwark','Iron Resolve','+18% vitality, −8% movement'],['flow','Lucent Current','+30% resolve regen, −10% maximum resolve'],['reaper','Night Harvest','Restore 3% vitality on a kill'],['resonance','Astral Conduit','Resonance hits +20% damage'],['counter','Afterimage','Perfect parries empower the next strike further']];
const timing={Warden:[[.12,.28],[.22,.42],[.12,.30],[.29,.53]],Ranger:[[.09,.22],[.17,.35],[.12,.28],[.23,.46]],Arcanist:[[.16,.33],[.22,.42],[.13,.30],[.32,.56]]};
function loadout(v,level){const skills=[0,1,2].map((_,i)=>level>=2+i&&v?.skills?.[i]===1?1:0);const allowed=level>=5?2:level>=2?1:0;const selected=[...new Set(Array.isArray(v?.passives)?v.passives:[])].filter(x=>passives.some(q=>q[0]===x)).slice(0,allowed);return {skills,passives:selected}}
function skill(k,i,v){if(i===6)return ['Launch / Dive','↑',12,0,1.8];if(i===7)return ['Jump cancel','↟',0,0,0];return i===0?classes[k].skills[0]:variants[k][(i-1)*2+(v?.skills?.[i-1]||0)]}
// Authored timing is quantized to the authoritative 60 Hz simulation.
function windowFor(k,i,finisher,alt,move='ground'){if(move!=='ground'){const [contactFrame,endFrame]=move==='launch'?[9,22]:move==='dive'?[7,19]:[5,13];return {contact:contactFrame/60,total:endFrame/60,contactFrame,endFrame}}let [contact,total]=timing[k][i];if(finisher){contact+=.04;total+=.06}if(alt&&i===3){contact+=.03;total+=.04}const contactFrame=Math.max(1,Math.round(contact*60)),endFrame=Math.max(contactFrame+1,Math.round(total*60));return {contact:contactFrame/60,total:endFrame/60,contactFrame,endFrame}}
function canLink(k,a,i){if(k!=='Warden'||!a||!a.hit||!a.scored?.has('hit')||a.elapsed+1e-9<a.contact+2/60||a.elapsed>=a.total)return false;if(a.move==='launch')return i===0&&!!a.launched;if(a.move==='air')return i===6; if(a.move==='dive')return false;return (a.i===0&&(i===1||i===3||i===6))||(a.i===1&&i===0)}
function reversalAngle(a,intent){if(!a||!intent||Math.hypot(intent.x,intent.y)<.2)return null;const dir=Math.atan2(intent.y,intent.x),delta=Math.atan2(Math.sin(dir-a.angle),Math.cos(dir-a.angle));return Math.abs(delta)>=Math.PI*2/3?dir:null}
function moveVelocity(vx,vy,tx,ty,dt,air=false){const x=tx-vx,y=ty-vy,d=Math.hypot(x,y),limit=(air?(Math.hypot(tx,ty)>.01?520:0):(Math.hypot(tx,ty)>.01?2400:3200))*dt;if(d<=limit||d===0)return {x:tx,y:ty};return {x:vx+x/d*limit,y:vy+y/d*limit}}
function advance(a,dt){if(!a)return {contact:false,done:true};const prev=a.elapsed;a.elapsed=Math.min(a.total,a.elapsed+Math.max(0,dt));const contact=!a.hit&&prev<a.contact&&a.elapsed+1e-9>=a.contact;if(contact)a.hit=true;return {contact,done:a.elapsed+1e-9>=a.total}}
function pose(a){if(!a)return 0;const e=a.elapsed;if(e<a.contact)return -.65*Math.sin(Math.PI*.5*e/a.contact);return 1.15*Math.sin(Math.PI*.5*(1-(e-a.contact)/(a.total-a.contact)))}
return {variants,descriptions,passives,loadout,skill,windowFor,advance,pose,canLink,reversalAngle,moveVelocity};}
function createFixedClock(step=1/60,maxSteps=5){
  let remainder=0,last=null,dropped=0;
  return {advance(now,tick){
    if(!Number.isFinite(now))return 0;
    if(last===null||now<last){last=now;remainder=0;return 0}
    const elapsed=(now-last)/1000;last=now;
    const available=remainder+elapsed;
    const limit=step*maxSteps;
    if(available>limit)dropped+=available-limit;
    remainder=Math.min(available,limit);
    let count=0;
    while(count<maxSteps&&remainder+1e-10>=step){
      remainder=Math.max(0,remainder-step);tick(step);count++;
    }
    return count;
  },reset(){last=null;remainder=0},get alpha(){return Math.min(1,remainder/step)},get dropped(){return dropped}};
}

// Continuous relative-motion contact against a circular hurt area. Returns earliest
// normalized time in [0,1] or null. Height is optional; the cylinder is not a mesh.
function sweepCircle(from,to,targetFrom,targetTo,radius,height=Infinity){
 const x=from.x-targetFrom.x,y=from.y-targetFrom.y;
 const dx=to.x-from.x-(targetTo.x-targetFrom.x),dy=to.y-from.y-(targetTo.y-targetFrom.y);
 const a=dx*dx+dy*dy,b=2*(x*dx+y*dy),c=x*x+y*y-radius*radius;
 let lo=0,hi=1;
 if(a<1e-12){if(c>0)return null}else{const discriminant=b*b-4*a*c;if(discriminant<0)return null;const root=Math.sqrt(discriminant);lo=Math.max(lo,(-b-root)/(2*a));hi=Math.min(hi,(-b+root)/(2*a))}
 if(Number.isFinite(height)){const z=(from.z||0)-(targetFrom.z||0),dz=(to.z||0)-(from.z||0)-((targetTo.z||0)-(targetFrom.z||0));if(Math.abs(dz)<1e-12){if(Math.abs(z)>height)return null}else{const t0=(-height-z)/dz,t1=(height-z)/dz;lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1))}}
 return lo<=hi?lo:null;
}
function snapshotPosition(o){return {x:o.x,y:o.y,z:o.z||0}}
// Existing centered melee cone contract; keep target radius on range, not angle.
function coneContains(origin,target,angle,range,half){const x=target.x-origin.x,y=target.y-origin.y;return Math.hypot(x,y)<range+(target.r||0)&&Math.abs(Math.atan2(Math.sin(Math.atan2(y,x)-angle),Math.cos(Math.atan2(y,x)-angle)))<half}

const rules={createActionRules,createFixedClock,sweepCircle,snapshotPosition,coneContains,mastery,slots,migrateItems,gearStats,temperCost,temper,salvage,poiseLimit,impact,tickEnemy,stick};if(typeof module!=='undefined'&&module.exports)module.exports=rules;else root.BTMRules=Object.freeze(rules);
})(typeof globalThis==='undefined'?this:globalThis);
