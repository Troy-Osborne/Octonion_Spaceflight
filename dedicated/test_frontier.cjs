'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const F=require('./fractal.js'),U=require('./frontier.cjs');
test('4D and 8D finite iteration and bounded samples',()=>{
  for(const d of [4,8]){const c=Array(d).fill(0);assert.equal(F.escape(c),0);c[0]=1;assert.equal(F.escape(c),3);assert.throws(()=>F.escape(c,100));}
  const p={p:Array(8).fill(0),fractal:{version:1,family:'octonion',offset:.2,iterations:24}};
  const points=F.points(p,'low');assert.ok(points.length>0&&points.length<=729);assert.deepEqual(points,F.points(p,'low'));assert.ok(points.every(q=>q.p.length===8&&q.p.every(Number.isFinite)));
});
test('axis neighbors are bounded, negative cells floor correctly',()=>{
  assert.equal(U.cell([-1,0,0,0,0,0,0,0])[0],-1);
  const cells=U.neighborhood(Array(8).fill(0),[{p:Array(8).fill(0)}]);
  assert.equal(cells.length,17);assert.equal(new Set(cells.map(x=>x.cell.join(','))).size,17);assert.equal(cells[0].count,1);
});
test('real Prolog replay and no fractals in occupied cells',async()=>{
  const cells=U.neighborhood(Array(8).fill(0),[{p:Array(8).fill(0)}]);
  const a=await U.generate(42,cells);assert.equal(a.length,16);assert.deepEqual(a,await U.generate(42,cells));assert.equal(new Set(a.map(p=>p.id)).size,16);assert.ok(a.every(p=>F.valid(p.fractal)));
});
