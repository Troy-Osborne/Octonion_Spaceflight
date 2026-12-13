'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),H=require('../game/hypercomplex.js'),P=require('../game/split-pilot.js');
test('two positive-norm legs sum to negative or null displacement',()=>{
 for(const d of [[0,0,3,4],[1,0,1,0],[2,1,3,4]]){
 const legs=P.plan(d);assert.equal(legs.length,2);assert.ok(legs.every(v=>P.Q(v)>0));assert.ok(H.norm(H.sub(d,H.add(...legs)))<1e-9);}
});
test('replay selected recorded negative-norm voyage using native controls',()=>{
 require('../game/split-showcase-data.js');const r=globalThis.SplitShowcaseData,e=H.create({geometry:'split-quaternion',seed:r.seed,limit:r.limit});let o=e.observe();
 assert.ok(P.Q(o.target)<0);for(const a of r.actions){o=e.step(a);assert.ok(P.Q(o.heading)>0);}
 assert.ok(o.success);assert.equal(o.step,r.expected.steps);assert.ok(Math.abs(o.distance-r.expected.distance)<1e-9);
});
test('native pilot computes successful course without direct negative-norm heading',()=>{
 const e=H.create({geometry:'split-quaternion',seed:101,limit:512}),p=P.createPilot();let o=e.observe();
 while(!o.done){o=e.step(p.action(o));assert.ok(P.Q(o.heading)>0);}
 assert.ok(o.success);
});
