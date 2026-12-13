'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),H=require('../game/preview-health.js');
test('startup, real frame heartbeat, pause, stall and explicit retry',()=>{
 let t=0,m=H.monitor(()=>t);m.stage('Modules','Loaded');m.frame(0);m.state('ready');assert.equal(m.snapshot().frames,1);
 m.state('playing');t=1000;m.frame(.5);assert.equal(m.snapshot().state,'playing');t=4500;m.check();assert.equal(m.snapshot().state,'stalled');
 m.retry();assert.equal(m.snapshot().state,'paused');m.state('playing');m.frame(1);m.state('paused');t=9000;m.check();assert.equal(m.snapshot().state,'paused');m.state('complete');assert.equal(m.snapshot().state,'complete');
});
test('startup watchdog and fatal error cannot become success',()=>{let t=0,m=H.monitor(()=>t);t=11000;m.check();assert.equal(m.snapshot().state,'error');m.state('ready');assert.equal(m.snapshot().state,'error');});
test('hidden tab does not report false stall',()=>{let t=0,m=H.monitor(()=>t);m.state('playing');t=4000;m.check(false);assert.equal(m.snapshot().state,'playing');});
