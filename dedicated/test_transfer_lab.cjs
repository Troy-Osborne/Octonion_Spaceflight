'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const T=require('./transfer-lab.cjs');
test('matched budgets and diagnostic actions charged to native episode',()=>{
  for(const p of [1,-1])for(const mode of ['reuse','recalibrate','selective']){
    const r=T.episode(42,p,mode,64);
    assert.ok(r.steps<=64);assert.equal(r.observations,r.steps+1);
    assert.equal(r.trace.length,r.steps);
    assert.equal(r.diagnostic_actions,mode==='reuse'?0:mode==='recalibrate'?2:1);
    if(mode!=='reuse'&&p===-1)assert.equal(r.correction_step,1);
    assert.ok(Number.isFinite(r.distance));assert.ok(r.cpu_us>=0);
  }
});
test('deterministic scientific observations and complete matched grid',()=>{
  const a=T.episode(9,-1,'selective',40),b=T.episode(9,-1,'selective',40);
  delete a.elapsed_ns;delete b.elapsed_ns;delete a.cpu_us;delete b.cpu_us;
  assert.deepEqual(a,b);
  const r=T.campaign([8,9],32);assert.equal(r.rows.length,12);
  assert.equal(Object.keys(r.groups).length,6);
  assert.ok(Object.values(r.groups).every(g=>g.n===2));
});
