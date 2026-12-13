'use strict';
const H=require('../game/hypercomplex.js');
function protocol(){
  let env=null,requests=0;
  return function(q){
    if(++requests>8192||!q||typeof q!=='object'||Array.isArray(q))throw Error('Invalid request or session budget exhausted');
    if(q.op==='describe')return {schema:'octo.geometry.manifest/1',modes:H.ids.map(H.describe),transport:'jsonl',limits:{requests:8192,episode_steps:4096}};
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
