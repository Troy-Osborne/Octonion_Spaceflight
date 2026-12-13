'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),H=require('../game/hypercomplex.js'),{protocol}=require('./geometry-lab.cjs');
const e=(n,i)=>Array.from({length:n},(_,j)=>+(i===j)),close=(a,b)=>H.norm(H.sub(a,b))<1e-9;
test('Cayley-Dickson products and split signs',()=>{
  assert.deepEqual(H.cd(e(4,1),e(4,2)),e(4,3));assert.deepEqual(H.cd(e(4,2),e(4,1)),H.scale(e(4,3),-1));
  assert.deepEqual(H.cd(e(4,2),e(4,2),true),e(4,0));
  assert.ok(close(H.cd(H.add(e(16,3),e(16,10)),H.sub(e(16,6),e(16,15))),e(16,0).map(()=>0)));
});
test('matrix identity and noncommutativity',()=>{
 const i=H.add(e(16,0),e(16,12)),a=e(16,4),b=e(16,8);
 assert.ok(close(H.matrix(i,a),a));assert.ok(close(H.matrix(a,i),a));assert.ok(!close(H.matrix(a,b),H.matrix(b,a)));
});
test('all geometries deterministic, finite and dimension-aware',()=>{
 for(const geometry of H.ids){const a=H.create({geometry,seed:7,limit:12}),b=H.create({geometry,seed:7,limit:12});
 assert.deepEqual(a.observe(),b.observe());const d=a.describe();assert.equal(a.world().contacts.length,1+2*d.dimension);
 for(const f of a.world().contacts){assert.deepEqual(f,H.cellRecipe(geometry,7,H.cellOf(f.p)));assert.ok(H.shape(geometry,f).every(p=>p.length===d.dimension&&p.every(Number.isFinite)));}
 for(let k=0;k<12;k++){const action=d.actions[1+k%(d.actions.length-1)],o=a.step(action);assert.deepEqual(o,b.step(action));assert.ok(Math.abs(H.norm(o.heading)-1)<1e-8);}
 assert.equal(a.observe().done,true);assert.throws(()=>a.step('coast'));
 }
});
test('procedural cells change during travel and replay on revisit',()=>{
 const a=H.create({geometry:'sedenion',seed:1,task:'explore'}),before=a.world();
 for(let i=0;i<40;i++)a.step('thrust');
 const after=a.world();assert.notDeepEqual(before.cell,after.cell);assert.deepEqual(after.contacts,H.neighborhood('sedenion',1,a.observe().position));
});
test('protocol describes varying action shapes and rejects unknown requests',()=>{
 const p=protocol();assert.equal(p({op:'describe'}).modes.length,H.ids.length);
 assert.throws(()=>p({op:'step',action:'thrust'}));
 p({op:'reset',configuration:{geometry:'split-quaternion',seed:1,limit:2}});
 assert.throws(()=>p({op:'step',action:'turn-15+'}));assert.equal(p({op:'step',action:'turn-2+'}).position.length,4);
 assert.throws(()=>p({op:'shell'}));
});
