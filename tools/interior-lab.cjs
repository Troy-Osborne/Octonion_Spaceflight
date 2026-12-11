'use strict';
// Data-only graph reference environment; no live vessel or executable blueprint.
const kinds=['airlock','bridge','observatory','engineering','habitat','laboratory'];
const ident=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,31}$/.test(x);
const fields=(x,ks)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===ks.split(' ').sort().join(',');
function requireOK(ok,msg){if(!ok)throw Error(msg);}
function validate(layout){
  requireOK(fields(layout,'schema id rooms corridors')&&layout.schema==='octo.interior/1'&&ident(layout.id),'Invalid layout identity');
  requireOK(Array.isArray(layout.rooms)&&layout.rooms.length>=7&&layout.rooms.length<=24&&Array.isArray(layout.corridors)&&layout.corridors.length<=64,'Size limit');
  const ids=new Map(),positions=new Set();
  for(const r of layout.rooms){
    requireOK(fields(r,'id kind capacity xy')&&ident(r.id)&&!ids.has(r.id)&&kinds.includes(r.kind)&&Number.isInteger(r.capacity)&&r.capacity>=1&&r.capacity<=8&&Array.isArray(r.xy)&&r.xy.length===2&&r.xy.every(x=>Number.isInteger(x)&&Math.abs(x)<=16),'Invalid room');
    requireOK(!positions.has(r.xy.join(',')),'Duplicate room center');positions.add(r.xy.join(','));ids.set(r.id,r);
  }
  const locks=[...ids.values()].filter(r=>r.kind==='airlock');
  requireOK(locks.length>=2&&kinds.every(k=>[...ids.values()].some(r=>r.kind===k)),'Missing required rooms');
  const pairs=new Set();
  for(const e of layout.corridors){
    requireOK(Array.isArray(e)&&e.length===2&&e.every(x=>ids.has(x))&&e[0]!==e[1],'Invalid corridor');
    const k=e.slice().sort().join(',');requireOK(!pairs.has(k),'Duplicate corridor');pairs.add(k);
  }
  function connected(closed=-1){
    const seen=new Set([locks[0].id]),queue=[locks[0].id];
    while(queue.length){
      const a=queue.shift();
      layout.corridors.forEach(([u,v],i)=>{
        const b=i===closed?null:a===u?v:a===v?u:null;
        if(b&&!seen.has(b)){seen.add(b);queue.push(b);}
      });
    }
    return seen.size===ids.size;
  }
  const failures=layout.corridors.flatMap((_,i)=>connected(i)?[]:[i]);
  const capacity=[...ids.values()].filter(r=>r.kind==='habitat').reduce((n,r)=>n+r.capacity,0);
  return {connected:connected(),single_corridor_failures:failures,habitat_capacity:capacity,
    corridor_cost:layout.corridors.reduce((n,[u,v])=>n+ids.get(u).xy.reduce((m,x,i)=>m+Math.abs(x-ids.get(v).xy[i]),0),0),
    eligible:connected()&&failures.length===0&&capacity>=4};
}
function create(raw){
  const layout=JSON.parse(JSON.stringify(raw));requireOK(validate(layout).eligible,'Design has not passed reference constraints');
  const rooms=new Map(layout.rooms.map(r=>[r.id,r])),actors=new Map(),closed=new Set();
  const occupancy=id=>[...actors.values()].filter(x=>x===id).length;
  function board(id,room){
    requireOK(ident(id)&&!actors.has(id)&&actors.size<8&&rooms.get(room)?.kind==='airlock'&&occupancy(room)<rooms.get(room).capacity,'Cannot board');
    actors.set(id,room);
  }
  function move(id,to){
    const from=actors.get(id);
    requireOK(from&&rooms.has(to)&&occupancy(to)<rooms.get(to).capacity&&layout.corridors.some(([a,b],i)=>!closed.has(i)&&((a===from&&b===to)||(a===to&&b===from))),'Invalid or blocked movement');
    actors.set(id,to);
  }
  function close(i){requireOK(Number.isInteger(i)&&i>=0&&i<layout.corridors.length&&closed.size===0,'Only one closure per exercise');closed.add(i);}
  function instrument(id){
    const r=rooms.get(actors.get(id));
    requireOK(r&&['bridge','observatory','engineering','laboratory'].includes(r.kind),'No instrument at this room');
    return {schema:'octo.interior.instrument/1',actor:id,room:r.id,kind:r.kind,status:'present_at_station',authority:'none'};
  }
  function snapshot(){return {schema:'octo.interior.snapshot/1',layout:layout.id,actors:[...actors].map(([id,room])=>({id,room})),closed:[...closed]};}
  return {board,move,close,instrument,snapshot};
}
function main(){
  const fs=require('node:fs'),file=process.argv[2];
  requireOK(file&&fs.statSync(file).size<=65536,'Supply small reviewed interior.json');
  const layout=JSON.parse(fs.readFileSync(file,'utf8')),evaluation=validate(layout);
  console.log(JSON.stringify({evaluation},null,2));
  if(!evaluation.eligible)process.exitCode=1;
}
if(require.main===module)main();
module.exports={validate,create};
