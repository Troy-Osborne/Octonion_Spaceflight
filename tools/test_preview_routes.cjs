'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{preview}=require('../dedicated/preview-routes.cjs');
function request(url,method='GET'){const r={status:null,body:null,headers:null};const matched=preview({url,method},{writeHead(s,h){r.status=s;r.headers=h;},end(b){r.body=b;}});return {...r,matched};}
test('public health check reports bundle availability, not multiplayer status',()=>{const r=request('/preview-health');assert.equal(r.status,200);const j=JSON.parse(r.body);assert.equal(j.available,true);assert.equal(j.sha256.length,64);assert.match(j.scope,/bundle presence only/);});
test('all canonical and legacy preview paths work including autoplay query and HEAD',()=>{
 for(const p of ['/split-showcase?autoplay=1','/split-showcase.html?autoplay=1','/geometry-lab/split-showcase.html?autoplay=1','/geometry-lab','/geometry-lab/','/geometry-lab/hypercomplex.js']){
  const r=request(p);assert.equal(r.status,200,p);assert.ok(r.body.length>100,p);
  const h=request(p,'HEAD');assert.equal(h.status,200);assert.equal(h.body,undefined);
 }
 assert.equal(request('/join','POST').matched,false);assert.equal(request('/geometry-lab/../dedicated/server.cjs').matched,false);
});
