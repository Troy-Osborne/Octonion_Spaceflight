'use strict';
const H=require('../game/hypercomplex.js');
const DEV=[11,23,41],EVAL=[101,103,107],LIMIT=256;
function teacher(o,d){
  if(o.distance<=.18||o.speed>0&&o.distance<.18+o.speed**2/6+.2*o.speed)return 'brake';
  let best='coast',score=o.heading_alignment;
  if(o.heading_alignment<.9995){
    for(const a of d.actions.slice(3)){
      const h=H.turn(o.geometry,o.heading,Number(a.slice(5,-1)),a.endsWith('+')?1:-1,o.steering);
      const alignment=H.dot(h,o.delta)/Math.max(o.distance,1e-12);
      if(alignment>score+1e-5){score=alignment;best=a;}
    }
    if(best!=='coast'&&score-o.heading_alignment>.0005)
      return o.speed>.01?'brake':best;
    if(o.heading_alignment<.5)return o.speed>0?'brake':'coast';
  }
  // Accept the best reachable discrete alignment instead of waiting forever
  // for an exact angle. A later step can refine as the displacement changes.
  return o.speed<2.8?'thrust':'coast';
}
function features(o){
  const d=Math.max(o.distance,1e-12),clip=x=>Math.max(-1,Math.min(1,x));
  return [...o.heading,...o.delta.map(v=>v/d),Math.min(d/8,1),o.speed/3,o.heading_alignment,
    clip((d-.18)*4),clip((d-.18-o.speed**2/6-.2*o.speed)*4),1];
}
function episode(geometry,steering,seed,policy,limit=LIMIT,record=false){
  const e=H.create({geometry,steering,seed,limit}),d=e.describe();let o=e.observe(),total=0,rows=[];
  while(!o.done){const a=policy(o,d),before=o;o=e.step(a);total+=o.reward;
    if(record)rows.push({observation:before,action:a,next_observation:o});
  }
  return {seed,success:o.success,steps:o.step,distance:o.distance,reward:total,final_speed:o.speed,...(record?{rows}:{})};
}
function train(rows,actions,epochs=12){
  const n=features(rows[0].observation).length,w=actions.map(()=>Array(n).fill(0));
  const infer=x=>{let k=0,b=-Infinity;for(let i=0;i<w.length;i++){const z=H.dot(w[i],x);if(z>b){b=z;k=i;}}return k;};
  for(let j=0;j<epochs;j++)for(const row of rows){
    const x=features(row.observation),target=actions.indexOf(row.action),prediction=infer(x);
    if(target!==prediction)for(let k=0;k<n;k++){w[target][k]+=.05*x[k];w[prediction][k]-=.05*x[k];}
  }
  return {weights:w,policy:o=>actions[infer(features(o))]};
}
function compare(geometry,steering='native',dev=DEV,evalSeeds=EVAL,limit=LIMIT,record=false){
  if(!Array.isArray(dev)||!Array.isArray(evalSeeds)||!dev.length||!evalSeeds.length||dev.length>16||evalSeeds.length>16||
    new Set([...dev,...evalSeeds]).size!==dev.length+evalSeeds.length)throw Error('Require disjoint unique seed panels');
  const d=H.describe(geometry),development=dev.map(seed=>episode(geometry,steering,seed,teacher,limit,true));
  const network=train(development.flatMap(r=>r.rows),d.actions);
  return {schema:'octo.geometry.comparison/1',geometry,steering,dimension:d.dimension,actions:d.actions,
    development,weights:network.weights,policy:'multiclass linear imitation ANN, no native spike training',
    teacher:evalSeeds.map(seed=>episode(geometry,steering,seed,teacher,limit,record)),
    learned:evalSeeds.map(seed=>episode(geometry,steering,seed,network.policy,limit,record)),
    neutral:evalSeeds.map(seed=>episode(geometry,steering,seed,()=> 'coast',limit,record))};
}
if(require.main===module){
  const fs=require('node:fs'),mode=process.argv[2]||'octonion',out=process.argv[3];
  if(!out)throw Error('Usage: node tools/geometry-benchmark.cjs GEOMETRY NEW_OUTPUT.json [native|plane]');
  const r=compare(mode,process.argv[4]||'native',DEV,EVAL,LIMIT,true);
  fs.writeFileSync(out,JSON.stringify(r),{flag:'wx'});
  for(const k of ['teacher','learned','neutral'])console.log(k,r[k].map(x=>({seed:x.seed,success:x.success,distance:x.distance})));
}
module.exports={teacher,features,episode,train,compare};
