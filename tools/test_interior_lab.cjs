'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),I=require('./interior-lab.cjs'),example=require('./interior-example.json');
test('portable ring has redundant routes and room capacity',()=>{
  assert.equal(I.validate(example).eligible,true);
  const l=structuredClone(example);l.corridors.pop();assert.equal(I.validate(l).eligible,false);
  assert.throws(()=>I.create(l));
});
test('crew graph exercise respects doors, room capacity and station presence',()=>{
  const c=I.create(example);c.board('tavi','room-0');c.board('orra','room-0');
  assert.throws(()=>c.board('kes','room-0'));c.close(0);assert.throws(()=>c.move('tavi','room-1'));
  for(const room of ['room-6','room-5','room-4','room-3','room-2','room-1'])c.move('tavi',room);
  assert.equal(c.instrument('tavi').kind,'bridge');assert.throws(()=>c.instrument('orra'));
  assert.equal(c.snapshot().actors.length,2);
});
