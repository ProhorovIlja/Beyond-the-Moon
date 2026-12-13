// Run with node test_clock.cjs. Tests the actual inline clock from index.html.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
const start=html.indexOf('function createFixedClock('), end=html.indexOf('const fixedClock=',start);
assert(start>=0&&end>start,'clock source missing');
const createClock=vm.runInNewContext(html.slice(start,end)+';createFixedClock');
for(const hz of [30,60,90,120,144,240]){
 const c=createClock();let ticks=0;
 c.advance(0,()=>assert.fail('first frame'));
 for(let i=1;i<=hz*10;i++)c.advance(i*1000/hz,dt=>{assert.equal(dt,1/60);ticks++});
 assert.equal(ticks,600,'refresh rate '+hz);
 assert.equal(c.dropped,0);
}
const c=createClock();c.advance(0,()=>{});
assert.equal(c.advance(10000,()=>{}),5);
assert(c.dropped>9);
c.reset();assert.equal(c.advance(20000,()=>{}),0);
assert.equal(c.advance(20001,()=>{}),0);
assert.equal(c.advance(20017,()=>{}),1);
assert.equal(c.advance(20016,()=>{}),0);
assert.equal(c.advance(NaN,()=>{}),0);
console.log('PASS: 60 Hz simulation across display rates, bounded stalls, reset, invalid time');
