'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),L=require('./navigation-lab.cjs');
test('same seed/action sequence gives same observation in native eight dimensions',()=>{
  const a=L.create(42,4),b=L.create(42,4);assert.deepEqual(a.observe(),b.observe());
  assert.equal(a.observe().local_delta.length,8);
  for(const action of ['turn-7+','thrust','brake','coast'])assert.deepEqual(a.step(action),b.step(action));
  assert.equal(a.observe().done,true);assert.throws(()=>a.step('coast'));
});
test('native hidden-axis turn changes local sensor, unknown controls rejected',()=>{
  const a=L.create(9);const before=a.observe();const after=a.step('turn-7+');
  assert.notEqual(after.local_delta[7],before.local_delta[7]);assert.ok(Math.abs(after.distance-before.distance)<1e-9);
  assert.throws(()=>a.step('shell'));assert.throws(()=>L.create(-1));
});
