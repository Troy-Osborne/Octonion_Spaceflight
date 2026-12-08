'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {once}=require('node:events');
const {createServer,createFlight}=require('./server.cjs');
const hostKey='a'.repeat(48);
test('one ship, scoped invitations, handoff, neutral input and seat reclamation',()=>{
  let now=1000, seq=0;
  const f=createFlight({hostKey,clock:()=>now});
  const poll=(id,keys=[],actions=[])=>f.exchange(id,{seq:++seq,keys,actions});
  assert.throws(()=>f.join('no'));
  const host=f.join(hostKey).id, invite=poll(host).invite;
  const guest=f.join(invite).id;
  const g=poll(guest,['q'],[{op:'leaveScreen'},{op:'seat',target:'anything'}]);
  assert.equal(g.invite,undefined);
  assert.equal(g.world.screen,'pilot');
  f.step();assert.equal(poll(host).world.ship.alt,0);
  const observed=poll(guest,[],[{op:'observed',id:'anchorage',profile:{mode:'survey',range:80}}]);
  assert.ok(observed.world.radar.anchorage);
  assert.ok(poll(host).world.radar.anchorage);
  assert.equal(poll(host,[],[{op:'seat',target:g.label}]).pilot,false);
  assert.equal(poll(guest,['q']).pilot,true);
  f.step();
  assert.ok(poll(host).world.ship.alt>0);
  assert.throws(()=>f.exchange(guest,{seq:1,keys:[],actions:[]}),/Stale/);
  now+=600;
  const altitude=poll(host).world.ship.alt;
  f.step();assert.equal(poll(host).world.ship.alt,altitude);
  for(let i=0;i<7;i++) f.join(invite);
  assert.throws(()=>f.join(invite),/eight/);
  now+=60000;poll(host);now+=31000;
  assert.equal(poll(host).pilot,true);
  assert.throws(()=>poll(guest),/Reconnect/);
});
test('HTTP entry points, shared clock without browsers and fleet delivery',async t=>{
  const server=createServer({hostKey});
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base='http://127.0.0.1:'+server.address().port;
  const post=(p,data,headers={})=>fetch(base+p,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(data)});
  assert.match(await (await fetch(base)).text(),/src="\/flight.js"/);
  assert.equal((await fetch(base+'/api/session')).status,404);
  assert.equal((await post('/join',{key:hostKey},{Origin:'https://example.org'})).status,403);
  const {id}=await (await post('/join',{key:hostKey})).json();
  const poll=async seq=>(await post('/flight',{seq,keys:[],actions:[]},{Authorization:id})).json();
  const first=await poll(1);
  await new Promise(r=>setTimeout(r,130));
  assert.ok((await poll(2)).world.tick>first.world.tick);
  assert.equal((await (await fetch(base+'/fleet.js')).arrayBuffer()).byteLength,8685247);
});

test('crew can walk and survey independently; autopilot docks, boards all and returns home',async()=>{
  let now=1000,seq=0;
  const f=createFlight({hostKey,clock:()=>now});
  const host=f.join(hostKey).id;
  const poll=(id,opts={})=>f.exchange(id,{seq:++seq,keys:[],actions:[],...opts});
  const start=poll(host,{catalog:true});
  const guest=f.join(start.invite).id, port={...start.ports.find(o=>o.sector)};
  assert.equal(start.ports.length,50);
  assert.equal(port.actual,undefined);
  function advance(n){for(let i=0;i<n;i++){now+=1000/60;f.step();}}
  poll(guest,{walk:true,keys:['d']});advance(20);
  assert.ok(poll(guest).avatar.x>8);assert.equal(poll(host).world.deck.x,13);
  poll(guest,{actions:[{op:'ashore'},{op:'approach',target:port.id}]});
  assert.equal(poll(guest).avatar.place,'home');assert.equal(poll(host).dock,'home');
  function arrive(target){
    poll(host,{actions:[{op:'approach',target}]});
    for(let i=0;i<120;i++){advance(30);if(poll(host).dock===target)return;}
    assert.fail('Approach did not arrive at '+target);
  }
  arrive(port.id);assert.equal(poll(guest).avatar.place,'ship');
  poll(guest,{actions:[{op:'ashore'},{op:'survey'}]});
  for(let i=0;i<60 && poll(host,{catalog:true}).ports.find(o=>o.id===port.id).total===port.total;i++){
    await new Promise(r=>setTimeout(r,50));now+=50;
  }
  const survey=poll(host,{catalog:true}).ports.find(p=>p.id===port.id);
  assert.equal(survey.confirmed,true);assert.equal(survey.total,port.total+1);
  const initial=poll(host,{actions:[{op:'releaseDock'}]}).world.ship.frame.map(v=>v.slice());
  poll(host,{rotation:{i:-1,j:3,sign:1}});advance(12);
  const frame=poll(host).world.ship.frame;
  for(let i=0;i<3;i++) assert.ok(Math.abs(frame[i].reduce((n,x,j)=>n+x*initial[3+i][j],0))>.04);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++)
    assert.ok(Math.abs(frame[i].reduce((n,x,k)=>n+x*frame[j][k],0)-Number(i===j))<1e-6);
  arrive('home');assert.equal(poll(host).world.ship.phase,'landed');
});

test('Prolog generation replays a seed; contrary survey reports change the learned facility',async()=>{
  const U=require('./universe.cjs');
  const ports=U.generate('19');
  assert.deepEqual(ports,U.generate('19'));assert.notDeepEqual(ports,U.generate('20'));
  assert.ok(ports.every(p=>new Set(p.axes).size===8));
  const rules=await U.learn([{material:'rock',actual:'archive'},{material:'rock',actual:'archive'}]);
  const rock=rules.find(m=>m.material==='rock');
  assert.deepEqual([rock.facility,rock.support,rock.total],['archive',3,5]);
});

test('survey archive survives reopening and stays scoped to its universe seed',t=>{
  const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'octo-surveys-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const {archive}=require('./archive.cjs');
  archive(dir,42).save(['haven-1','haven-2']);
  assert.deepEqual(archive(dir,42).load(),['haven-1','haven-2']);
  assert.deepEqual(archive(dir,43).load(),[]);
});
