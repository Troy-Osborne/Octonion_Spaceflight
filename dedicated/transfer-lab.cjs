'use strict';
// Native offline navigation lab; intervention reverses all turn commands at the adapter.
// Policies never see polarity. Every probe consumes a normal action and observation.
const L=require('./navigation-lab.cjs');
const modes=['reuse','recalibrate','selective'];
const flip=a=>a.startsWith('turn-')?a.slice(0,-1)+(a.endsWith('+')?'-':'+'):a;
const theta=.48*12/60;
function axis(o){return o.turn_alignment.reduce((best,v,i,a)=>Math.abs(v)>Math.abs(a[best])?i:best,0);}
function turn(i,sign){return 'turn-'+(i+1)+(sign>0?'+':'-');}
function infer(before,after,a){
  const i=Number(a[5])-1, sign=a.endsWith('+')?1:-1;
  // At rest, right multiplication rotates the forward vector in a two-plane.
  const signal=sign*before.turn_alignment[i]*before.distance*Math.sin(theta);
  if(Math.abs(signal)<1e-9)return null;
  const residual=after.local_delta[0]-before.local_delta[0]*Math.cos(theta);
  const ratio=residual/signal;
  return Math.abs(Math.abs(ratio)-1)<1e-6?Math.sign(ratio):null;
}
function policy(o,sign){
  const aligned=o.local_delta[0]/Math.max(o.distance,1e-12);
  if(o.speed>0&&(aligned<.996||o.distance<=.12+o.speed*o.speed/8+o.speed*.2))return 'brake';
  if(aligned<.996){const i=axis(o);return turn(i,Math.sign(o.turn_alignment[i])*sign);}
  return 'thrust';
}
function episode(seed,polarity,mode,limit=256){
  if(!modes.includes(mode)||![1,-1].includes(polarity))throw Error('invalid condition');
  const env=L.create(seed,limit);let o=env.observe(),sign=1,probes=0,firstCorrection=null,wrongTurns=0;
  const start=process.hrtime.bigint(),cpuStart=process.cpuUsage(),trace=[];
  function act(a,diagnostic=false){
    const before=o;
    o=env.step(polarity===1?a:flip(a));
    if(diagnostic)probes++;
    if(a.startsWith('turn-')&&sign!==polarity)wrongTurns++;
    trace.push({action:a,diagnostic,observation:o});
    return before;
  }
  function probe(a){
    const before=act(a,true),estimate=infer(before,o,a);
    if(estimate!==null){sign=estimate;if(firstCorrection===null&&sign!==1)firstCorrection=o.step;}
    return estimate;
  }
  if(mode==='recalibrate'&&!o.done){
    const a=turn(axis(o),1);
    const one=probe(a);
    if(!o.done){const two=probe(flip(a));if(one===null||two===null||one!==two)sign=1;}
  }
  if(mode==='selective'&&!o.done){
    // A task-directed turn doubles as a compatibility observation.
    const a=policy(o,sign);
    if(a.startsWith('turn-'))probe(a);
  }
  while(!o.done)act(policy(o,sign));
  const elapsed_ns=Number(process.hrtime.bigint()-start), cpu=process.cpuUsage(cpuStart);
  return {seed,polarity,mode,limit,success:o.success,distance:o.distance,steps:o.step,
    observations:o.step+1,diagnostic_actions:probes,wrong_mapping_turns:wrongTurns,
    correction_step:firstCorrection,elapsed_ns,cpu_us:cpu.user+cpu.system,trace};
}
function campaign(seeds,limit=256){
  const rows=[];
  for(const seed of seeds)for(const polarity of [1,-1])for(const mode of modes)rows.push(episode(seed,polarity,mode,limit));
  const groups={};
  for(const mode of modes)for(const polarity of [1,-1]){
    const a=rows.filter(r=>r.mode===mode&&r.polarity===polarity),sum=k=>a.reduce((s,r)=>s+r[k],0);
    groups[mode+'/'+polarity]={n:a.length,success:a.filter(r=>r.success).length,
      steps:sum('steps'),observations:sum('observations'),diagnostic_actions:sum('diagnostic_actions'),
      wrong_mapping_turns:sum('wrong_mapping_turns'),elapsed_ns:sum('elapsed_ns'),cpu_us:sum('cpu_us'),
      mean_final_distance:sum('distance')/a.length,
      recovered:a.filter(r=>r.correction_step!==null).length};
  }
  const negative_transfer=rows.filter(r=>r.mode==='reuse'&&!r.success&&rows.some(q=>q.seed===r.seed&&q.polarity===r.polarity&&q.mode==='recalibrate'&&q.success)).length;
  return {schema:'octo.transfer/1',seeds,limit,groups,negative_transfer,rows};
}
if(require.main===module){
  const fs=require('node:fs'),report=campaign(Array.from({length:32},(_,i)=>100+i));
  console.log(JSON.stringify({...report,rows:undefined},null,2));
  if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(report)+'\n',{flag:'wx'});
}
module.exports={episode,campaign,infer,policy};
