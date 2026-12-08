'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createFlight}=require('./server.cjs'),Scenic=require('./scenic.js');
const hostKey='a'.repeat(48);
const destinations=[
{id:'haven-1',name:'Fern Haven',p:[-4,2,2,1,0,0,0,0],sector:1,material:'reef',actual:'nursery',facility:'nursery'},
{id:'haven-2',name:'Lumen Haven',p:[-1,1,2,0,1,0,0,0],sector:1,material:'glass',actual:'archive',facility:'archive'},
{id:'haven-3',name:'Far Haven',p:[22,8,4,3,1,0,0,0],sector:2,material:'ice',actual:'garden',facility:'garden'}];
test('scenic invitation, three-stop cruise, mid-flight joining and authority',()=>{
 let now=1000,seq=0;
 const f=createFlight({hostKey,clock:()=>now,destinations,seed:'74021'});
 const poll=(id,opts={})=>f.exchange(id,{seq:++seq,keys:[],actions:[],...opts});
 const host=f.join(hostKey).id,first=poll(host,{catalog:true});
 assert.ok(first.world.region);
 assert.deepEqual(Scenic.stops(first.ports,first.world.ship.p),['anchorage','haven-1','haven-2']);
 assert.equal(Scenic.link('https://example.test','crew',true),'https://example.test/#scenic:crew');
 assert.deepEqual(Scenic.parse('#scenic:crew'),{key:'crew',scenic:true});
 const guest=f.join(first.invite).id,g=poll(guest,{scenic:true,keys:['q','d'],actions:[{op:'tourStart'},{op:'ashore'}]});
 assert.equal(g.avatar.place,'ship');assert.equal(g.tour,null);assert.equal(g.pilot,false);assert.equal(g.invite,undefined);
 assert.equal(poll(host,{scenic:true,keys:['q'],actions:[{op:'tourStart'}]}).tour,null);f.step();assert.equal(poll(host).world.ship.alt,0);
 assert.equal(poll(host,{actions:[{op:'tourStart'}]}).tour.stops.length,3);
 let visited=new Set(),late=null,latest;
 for(let i=0;i<15000;i++){now+=1000/60;f.step();if(i%30===0){latest=poll(host);if(latest.dock)visited.add(latest.dock);poll(guest,{scenic:true});if(i===180){late=f.join(first.invite).id;const r=poll(late,{scenic:true,catalog:true});assert.equal(r.avatar.place,'ship');assert.ok(r.world.tick>0);assert.ok(r.tour)}if(late)poll(late,{scenic:true});if(!latest.tour)break}}
 assert.deepEqual([...visited],['anchorage','haven-1','haven-2']);assert.equal(latest.dock,'haven-2');assert.equal(latest.tour,null);
 assert.equal(poll(guest,{actions:[{op:'tourStart'}]}).tour,null);
 poll(host,{actions:[{op:'tourStart'}]});assert.equal(poll(host,{actions:[{op:'tourStop'}]}).tour,null);
 assert.equal(poll(host,{actions:[{op:'seat',target:g.label}]}).pilot,false);assert.equal(poll(guest).pilot,true);
 assert.equal(poll(guest,{scenic:true,actions:[{op:'tourStart'}]}).tour,null);
});
