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
const rules={mastery,slots,migrateItems,gearStats,temperCost,temper,salvage,poiseLimit,impact,tickEnemy,stick};if(typeof module!=='undefined'&&module.exports)module.exports=rules;else root.BTMRules=Object.freeze(rules);
})(typeof globalThis==='undefined'?this:globalThis);
