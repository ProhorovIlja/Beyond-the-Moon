// node test_expression.cjs — executes the real inline gameplay code with a minimal
// DOM/storage stub. No GPU, browser event delivery, rendering or audio assertions.
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const rules=fs.readFileSync(path.join(__dirname,'combat-rules.js'),'utf8');
const env=`const elements=new Map();const context={setTransform(){}};const get=id=>{if(!elements.has(id))elements.set(id,{style:{},classList:{add(){},remove(){}},addEventListener(){},getContext(){return context},firstElementChild:{style:{}}});return elements.get(id)};
const document={getElementById:get,querySelectorAll(){return []}};const window={};const localStorage={getItem(){return null},setItem(){}};const innerWidth=1280,innerHeight=800,devicePixelRatio=1;function addEventListener(){}function requestAnimationFrame(){};const navigator={getGamepads(){return []}};const module={exports:{}};`;
const checks=`
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const near=(a,b)=>Math.abs(a-b)<1e-8;
for(const hz of [30,60,90,120,144,240]){const c=createFixedClock();let count=0;c.advance(0,()=>{});for(let n=1;n<=hz*10;n++)c.advance(n*1000/hz,dt=>{assert(dt===1/60,'step');count++});assert(count===600&&c.dropped===0,'clock '+hz)}
let c=createFixedClock();c.advance(0,()=>{});assert(c.advance(10000,()=>{})===5&&c.dropped>9,'stall');c.reset();assert(c.advance(20000,()=>{})===0,'reset');
start({kind:'Warden',level:5});enemies=[];p.cd.fill(0);p.crit=0;spawn('brute',p.x+50,p.y);let e=enemies[0],hp=e.hp;
cast(0,true);const a=p.action;assert(a.contactFrame===7&&a.endFrame===17,'frame timeline');
for(let n=0;n<6;n++)tickAction(1/60);assert(e.hp===hp&&!a.hit,'early hit');
tickAction(1/60);assert(e.hp<hp&&a.hit&&p.combo===1,'contact');
const h=e.hp;tickAction(1/60);assert(e.hp===h&&!BTMAction.canLink('Warden',a,1),'early link or duplicate hit');
tickAction(1/60);assert(BTMAction.canLink('Warden',a,1)&&!BTMAction.canLink('Warden',a,2)&&!BTMAction.canLink('Ranger',a,1),'cancel graph');
const mp=p.mp,cd=p.cd[0];keys={KeyA:true};requestCast(1,true);keys={};simulationTick(1/60);assert(p.action?.i===1&&p.action.reversal&&p.action.linked&&near(Math.abs(p.action.angle),Math.PI),'reversal sample');assert(p.mp<mp&&p.cd[0]<=cd&&p.cd[0]>0,'cost/cooldown');
assert(!p.style.recent.some(t=>t.tag==='reversal'),'unconfirmed reversal rewarded');tickAction(.25);assert(p.style.recent.filter(t=>t.tag==='reversal').length===1,'reversal reward missing or duplicated');
start({kind:'Warden',level:5});enemies=[];p.cd.fill(0);cast(0);tickAction(.15);assert(p.action.hit&&!p.action.scored.has('hit')&&!BTMAction.canLink('Warden',p.action,1),'whiff cancel');cast(1,true);assert(p.action.i===0&&p.buffer?.i===1,'whiff recovery');
start({kind:'Warden',level:5});enemies=[];p.cd.fill(0);spawn('brute',p.x+50,p.y);cast(0,true);tickAction(.12);cast(3,true);assert(p.buffer?.i===3,'early link input not buffered');tickAction(2/60);assert(p.action?.i===3&&p.action.linked,'buffered link not executed');
start({kind:'Warden',level:5});enemies=[];p.cd.fill(0);spawn('brute',p.x+50,p.y);cast(0,true);tickAction(.15);p.mp=0;const same=p.action;cast(1,true);assert(p.action===same,'insufficient resolve canceled');
p.mp=100;p.cd[1]=.5;cast(1,true);assert(p.action===same,'cooldown bypass');p.cd[1]=0;cast(4,true);assert(!p.action&&p.dodge>0,'defensive cancel');
let v=BTMAction.moveVelocity(0,0,162,0,1/60);assert(near(v.x,40),'acceleration');v=BTMAction.moveVelocity(162,0,-162,0,1/60);assert(v.x===122,'momentum reversal');v=BTMAction.moveVelocity(10,0,0,0,1/60);assert(v.x===0,'brake');
start({kind:'Warden',level:5});enemies=[];spawn('brute',500,400);keys={KeyD:true};const x=p.x;update(1/60);assert(near(p.x-x,40/60),'live velocity');keys={KeyA:true};update(1/60);assert(near(p.vx,0),'live brake');update(1/60);assert(p.vx<0,'live reverse');
start({kind:'Ranger',level:5});enemies=[];spawn('brute',500,400);keys={KeyD:true};const rx=p.x;update(1/60);assert(near(p.x-rx,classes.Ranger.speed/60),'ranger movement changed');
start({kind:'Warden',level:5});enemies=[];spawn('brute',500,400);keys={};requestCast(0,true);hitstop=.025;simulationTick(1/60);assert(!p.action&&inputCommands.length===1,'hitstop queue');simulationTick(1/60);assert(!p.action&&inputCommands.length===1,'hitstop second tick');simulationTick(1/60);assert(p.action&&inputCommands.length===0,'hitstop input lost');
return 'PASS: inline clock, contact timeline, cancel graph, sampled reversal, confirmed-only style, early buffer, costs, whiff, defense, velocity, Ranger parity, hitstop queue';
`;
const inline=html.split('<script>')[1].split('</script>')[0];
console.log(new Function(env+'\n'+rules+'\nconst BTMRules=module.exports;\n'+inline+'\n'+checks)());
