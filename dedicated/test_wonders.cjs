'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const W=require('./wonders.js'),K=require('./octo-keys.js'),G=require('../game/core.js');
const families=['trefoil_station','trefoil_world','hopf_harbour','hypermoon'];
function port(family){return {id:'wonder-1',p:Array(8).fill(0),wonder:{family,scale:1,axes:[0,1,2,3,4,5,6,7],batch:1,version:1}};}
test('all native recipes close, remain finite and clear circuit chords',()=>{
 for(const family of families){
  const p=port(family),center=[3,0,0,0,0,0,0,0];
  for(const quality of ['low','balanced','high'])for(const l of W.curves(p,quality)){
   assert.ok(G.F.norm(G.F.sub(l.points[0],l.points.at(-1)))<1e-9);
   assert.ok(l.points.every(v=>v.length===8&&v.every(Number.isFinite)&&G.F.norm(G.F.sub(v,center))<2.2));
  }
  const route=[p.p,...W.circuit(p)];assert.deepEqual(route.at(-1),p.p);
  for(let i=1;i<route.length;i++)assert.ok(G.F.norm(G.F.sub(G.F.mul(G.F.add(route[i-1],route[i]),.5),center))>2.7);
 }
});
test('keyboard physical digits, reverse modifier and release',()=>{
 const k=K.create();for(let axis=1;axis<=7;axis++){
  assert.equal(k.event({code:'Digit'+axis,shiftKey:true},true),true);
  assert.deepEqual(k.value(),{kind:'octonion',axis,sign:1});
  k.event({code:'AltLeft',shiftKey:true,altKey:true},true);assert.equal(k.value().sign,-1);
  k.event({code:'Digit'+axis,shiftKey:true,altKey:true},false);assert.equal(k.value(),null);
 }
 k.event({code:'Digit3',shiftKey:true},true);k.event({code:'ShiftLeft',shiftKey:false},false);assert.equal(k.value(),null);
});
test('right octonion multiplication preserves the frame and reverses for each axis',()=>{
 for(let axis=1;axis<=7;axis++){
  const f=Array.from({length:8},(_,i)=>G.axis(i)),u=G.F.ou(axis,.43),v=G.F.ou(axis,-.43);
  const turned=f.map(x=>G.F.om(x,u));
  for(let i=0;i<8;i++){assert.ok(G.F.norm(G.F.sub(G.F.om(turned[i],v),f[i]))<1e-10);
   for(let j=0;j<8;j++)assert.ok(Math.abs(G.F.dot(turned[i],turned[j])-Number(i===j))<1e-10);}
 }
});
test('Prolog batches preserve original haven IDs and replay deterministically',()=>{
 const U=require('./universe.cjs'),a=U.generate('19');assert.deepEqual(a,U.generate('19'));
 assert.equal(a.length,72);assert.equal(a.filter(p=>p.wonder?.batch===1).length,8);
 assert.equal(a.filter(p=>p.wonder?.batch===2).length,8);assert.equal(a.filter(p=>p.wonder?.batch===3).length,8);
 assert.ok(a.slice(0,48).every((p,i)=>p.id==='haven-'+(i+1)));
 assert.ok(a.slice(48).every(p=>W.valid(p.wonder)));
});
