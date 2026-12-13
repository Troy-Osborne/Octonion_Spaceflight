'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),H=require('../game/hypercomplex.js'),D=require('../game/geometry-discovery.js'),S=require('./geometry-system-id.cjs');
test('masked probes preserve products and do not expose identity label',()=>{
 const p=D.instrument({geometry:'octonion',seed:14,blind:true,budget:2048}),d=p.describe();
 assert.equal(d.geometry,undefined);assert.equal(d.dimension,8);
 const r=D.characterize(p);
 assert.equal(r.commutativity,'counterexample');assert.equal(r.associativity,'counterexample');
 assert.ok(r.probes<=2048);
});
test('probe budgets and bad operands reject; partial evidence is explicit',()=>{
 const p=D.instrument({geometry:'sedenion',budget:2});
 assert.throws(()=>p.multiply([1],[2]));
 const a=D.basis(16,0);p.multiply(a,a);p.multiply(a,a);assert.throws(()=>p.multiply(a,a));
 const r=D.characterize(D.instrument({geometry:'quaternion',budget:1}));
 assert.equal(r.associativity,'unknown');assert.equal(r.exhausted,true);
});
test('learned actuator predictions match fresh observations in every mode',()=>{
 for(const geometry of H.ids){
  const p=D.instrument({geometry,budget:8192}),m=S.fit(p),n=m.dimension;
  const h=H.unit(Array.from({length:n},(_,i)=>Math.sin(i+1.2)));
  for(const a of m.actions)assert.ok(H.norm(H.sub(S.predict(m,h,a),p.turn(h,a)))<1e-8,geometry+' '+a);
 }
});
test('calibration is deterministic and evaluation uses frozen model',()=>{
 const a=S.run('quaternion','native',[211],64),b=S.run('quaternion','native',[211],64);
 assert.deepEqual(a,b);assert.equal(a.learned[0].seed,211);
});

test('learned tensor reconstructs unknown products and finds matrix identity and zero divisor',()=>{
 const p=D.instrument({geometry:'matrix-quaternion',seed:17,blind:true,budget:257}),m=D.learnTable(p);
 const a=Array.from({length:16},(_,i)=>Math.sin(i)),b=Array.from({length:16},(_,i)=>Math.cos(i));
 assert.ok(H.norm(H.sub(D.product(m,a,b),p.multiply(a,b)))<1e-9);
 const r=D.analyzeTable(m,10000);
 assert.equal(r.associativity,'basis_verified_on_fitted_table');assert.ok(r.identity);assert.ok(r.zeroDivisor);
 assert.ok(H.norm(D.product(m,r.zeroDivisor.a,r.zeroDivisor.b))<1e-9);
});
test('span induction and independent JSONL instrument',()=>{
 const p=D.instrument({geometry:'sedenion',blind:true,budget:512}),r=D.discoverSpan(p);
 assert.equal(r.rank,16);
 const api=require('./geometry-lab.cjs').protocol();api({op:'reset',configuration:{geometry:'octonion',limit:2}});
 const d=api({op:'probe_reset',configuration:{geometry:'quaternion',blind:true,budget:1}});
 assert.equal(d.geometry,undefined);assert.equal(d.dimension,4);
 const e=D.basis(4,0),r2=api({op:'probe_product',a:e,b:e});assert.equal(r2.remaining,0);
 assert.throws(()=>api({op:'probe_product',a:e,b:e}));assert.equal(api({op:'step',action:'coast'}).step,1);
});
