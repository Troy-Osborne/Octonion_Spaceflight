'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),S=require('../game/split-showcase.js'),P=require('../game/split-pilot.js');
require('../game/split-showcase-data.js');
const D=globalThis.SplitShowcaseData;
test('45 second timeline replays the recorded negative-Q target without teleporting',()=>{
 const f=S.replay(D);assert.equal(f.length,D.actions.length+1);
 assert.equal(S.timeline(f,0).scene,'geometry');assert.equal(S.timeline(f,20).scene,'flight');assert.equal(S.timeline(f,45).scene,'arrival');
 assert.equal(S.timeline(f,45).success,true);assert.deepEqual(S.timeline(f,45).position,f.at(-1).position);
 assert.ok(f.every(x=>P.Q(x.heading)>0));assert.ok(f.every((x,i)=>!i||Math.hypot(...x.position.map((v,j)=>v-f[i-1].position[j]))<=.60000001));
});
test('null-cone samples and projected coordinates are finite',()=>{
 const m=S.nullMesh();assert.equal(m.pts.length,m.nu*m.nv);assert.ok(m.pts.every(p=>Math.abs(P.Q(p))<1e-10));
 for(const t of [0,9,20,36,45])assert.ok(m.pts.every(p=>S.projector(t,[0,0,0,0])(p).every(Number.isFinite)));
});
