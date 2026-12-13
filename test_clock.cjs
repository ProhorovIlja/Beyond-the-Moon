// Run with node test_clock.cjs. Tests the shared clock from combat-rules.js.
const assert=require('node:assert/strict');
const createClock=require('./combat-rules.js').createFixedClock;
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
