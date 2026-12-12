'use strict';
// Isolated deterministic environment using the same flight core as multiplayer.
const G=require('../game/core.js');
const actions=['coast','thrust','brake',...Array.from({length:7},(_,i)=>['turn-'+(i+1)+'+','turn-'+(i+1)+'-']).flat()];
function create(seed,limit=256){
  if(!Number.isInteger(seed)||seed<0||seed>4294967295||!Number.isInteger(limit)||limit<1||limit>512)throw Error('Invalid episode');
  let x=seed>>>0;const rnd=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
  const s=G.create();s.aboard=true;s.screen='pilot';s.ship.phase='orbit';s.ship.p=Array(8).fill(0);s.ship.orbitSpeed=0;s.thrustScale=.45;s.steeringScale=.7;
  const target=G.F.mul(G.F.unit(Array.from({length:8},()=>rnd()*2-1)),4+4*rnd());
  let steps=0,done=false;
  function observe(){
    const delta=G.F.sub(target,s.ship.p),distance=G.F.norm(delta);
    return {schema:'octo.nav.observation/1',step:steps,local_delta:s.ship.frame.map(v=>G.F.dot(v,delta)),distance,turn_alignment:Array.from({length:7},(_,i)=>G.F.dot(G.F.om(s.ship.frame[0],G.F.ou(i+1,Math.PI/2)),delta)/Math.max(distance,1e-12)),speed:s.ship.orbitSpeed,done,success:distance<=.15&&s.ship.orbitSpeed<=.2};
  }
  function step(action){
    if(done||!actions.includes(action))throw Error('Invalid action or ended episode');
    const before=observe();
    for(let k=0;k<12;k++){
      if(action.startsWith('turn-')){
        const axis=Number(action[5]),sign=action.endsWith('+')?1:-1,unit=G.F.ou(axis,sign*.48*G.DT);
        s.ship.frame=s.ship.frame.map(v=>G.F.om(v,unit));s.ship.h=s.ship.frame[0].slice();
      }
      G.step(s,new Set(action==='thrust'?['w']:action==='brake'?['b']:[]),G.DT);
    }
    steps++;let o=observe();done=o.success||steps>=limit||o.distance>64;o=observe();
    return {...o,reward:before.distance-o.distance-(o.speed*.002)+(o.success?5:0)};
  }
  return {observe,step};
}
function main(){
  const readline=require('node:readline'),rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});let env=null,count=0;
  rl.on('line',line=>{
    try{
      if(++count>514||line.length>2048)throw Error('Session budget exceeded');
      const q=JSON.parse(line);let r;
      if(q.op==='reset'&&!env){env=create(q.seed,q.limit);r=env.observe();}
      else if(q.op==='step'&&env)r=env.step(q.action);
      else throw Error('Invalid operation');
      console.log(JSON.stringify(r));
    }catch(e){console.log(JSON.stringify({error:e.message}));rl.close();process.stdin.destroy();}
  });
}
if(require.main===module)main();
module.exports={actions,create};
