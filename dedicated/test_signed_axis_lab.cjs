'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const T=require('./signed-axis-lab.cjs');
test('all 128 independently signed maps at a regression seed',()=>{
  for(let mask=0;mask<128;mask++){
    const a=T.episode(42,T.signs(7,mask),'single');
    assert.equal(a.exact,true);assert.equal(a.steps,7);
    assert.equal(a.observations,8);
  }
});
test('permutation recovery and matched paired costs',()=>{
  for(let j=0;j<12;j++){
    const m=T.permutation(17+j*7919);
    for(const mode of ['single','paired']){
      const a=T.episode(9,m,mode,'permutation');
      assert.deepEqual(a.learned,m);
      assert.equal(a.steps,mode==='single'?7:14);
      assert.equal(a.trace.length,a.steps);
    }
  }
});
test('abstention rather than guessing when zero or inconsistent observations',()=>{
  const frame=Array.from({length:8},(_,i)=>Array.from({length:8},(_,j)=>+(i===j)));
  assert.equal(T.infer(frame,Array(8).fill(0),Array(8).fill(0),[1,-1]),null);
  assert.equal(T.infer(frame,[1,0,0,0,0,0,0,0],Array(8).fill(0),[1,-1]),null);
});
test('budget and invalid maps',()=>{
  const a=T.episode(9,T.signs(7,127),'paired','sign',3);
  assert.equal(a.exact,false);assert.equal(a.steps,3);
  assert.throws(()=>T.episode(9,[1,1,3,4,5,6,7]));
  assert.throws(()=>T.episode(9,[2,1,3,4,5,6,7]));
});
test('three-step escape from retained development plateau',()=>{
  const m=T.signs(7,16);
  const a=T.episode(10007,m,'single','sign',128,7,'greedy');
  const b=T.episode(10007,m,'single','sign',128,7,'lookahead3');
  assert.ok(a.alignment<.996);
  assert.ok(b.alignment>=.996);
  assert.equal(b.exact,true);assert.ok(b.steps<=128);
});
