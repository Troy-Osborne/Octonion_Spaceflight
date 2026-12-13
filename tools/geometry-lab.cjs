'use strict';
const H=require('../game/hypercomplex.js'),D=require('../game/geometry-discovery.js');
function protocol(){
  let env=null,probe=null,requests=0;
  return function(q){
    if(++requests>8192||!q||typeof q!=='object'||Array.isArray(q))throw Error('Invalid request or session budget exhausted');
    if(q.op==='describe')return {schema:'octo.geometry.manifest/1',modes:H.ids.map(H.describe),transport:'jsonl',limits:{requests:8192,episode_steps:4096,probe_calls:8192},instrument:{schema:'octo.geometry.instrument/1',operations:['probe_reset','probe_describe','probe_product','probe_turn']}};
    if(q.op==='probe_reset'){probe=D.instrument(q.configuration||{});return probe.describe();}
    if(q.op==='probe_describe'||q.op==='probe_product'||q.op==='probe_turn'){
      if(!probe)throw Error('Probe reset required');
      if(q.op==='probe_describe')return probe.describe();
      const result=q.op==='probe_product'?probe.multiply(q.a,q.b):probe.turn(q.heading,q.action);
      return {schema:'octo.geometry.measurement/1',result,remaining:probe.describe().remaining};
    }
    if(q.op==='reset'){env=H.create(q.configuration);return env.observe();}
    if(!env)throw Error('Reset required');
    if(q.op==='observe')return env.observe();
    if(q.op==='world')return env.world();
    if(q.op==='step')return env.step(q.action);
    throw Error('Unknown operation');
  };
}
if(require.main===module){
  const handle=protocol(),rl=require('node:readline').createInterface({input:process.stdin,crlfDelay:Infinity});
  rl.on('line',line=>{try{if(line.length>8192)throw Error('Request too large');console.log(JSON.stringify(handle(JSON.parse(line))));}catch(e){console.log(JSON.stringify({error:e.message}));}});
}
module.exports={protocol};
