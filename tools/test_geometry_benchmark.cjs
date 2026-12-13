'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),B=require('./geometry-benchmark.cjs');
test('bounded comparison freezes learned policy and reports each outcome',()=>{
 const a=B.compare('quaternion','native',[1],[2],16);
 assert.deepEqual(a,B.compare('quaternion','native',[1],[2],16));
 for(const k of ['teacher','learned','neutral'])assert.equal(a[k][0].seed,2);
 assert.equal(a.weights.length,9);assert.throws(()=>B.compare('quaternion','native',[1],[1],16));
});
