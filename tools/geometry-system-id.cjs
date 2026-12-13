'use strict';
// Learn normalized linear actuator maps from measured direction transitions.
// No algebra product or action preview is used by the fitted policy.
const H=require('../game/hypercomplex.js'),D=require('../game/geometry-discovery.js'),B=require('./geometry-benchmark.cjs');
function fit(probe){
  const d=probe.describe(),n=d.dimension,E=Array.from({length:n},(_,i)=>D.basis(n,i));
  const models={};
  for(const action of d.actions){
    const columns=E.map(e=>probe.turn(e,action));
    // A normalized linear map gives only column directions. Recover relative
    // column magnitudes by measuring normalized sums of anchor+column.
    // Solve two independent coefficients in the span of the two measured
    // unit columns. Absolute scale is immaterial after normalization.
    const weights=[1];
    for(let j=1;j<n;j++){
      const a=columns[0],b=columns[j],c=H.dot(a,b),den=1-c*c;
      if(den<1e-10)throw Error('Degenerate actuator calibration');
      const z=probe.turn(H.unit(H.add(E[0],E[j])),action);
      const x=H.dot(a,z),y=H.dot(b,z),alpha=(x-c*y)/den,beta=(y-c*x)/den;
      if(alpha<1e-9||beta<1e-9||!Number.isFinite(beta/alpha))throw Error('Ambiguous scale');
      weights.push(beta/alpha);
    }
    models[action]=columns.map((v,i)=>H.scale(v,weights[i]));
  }
  return {schema:'octo.geometry.actuator_model/1',dimension:n,actions:d.actions.slice(),models,probes:d.remaining-probe.describe().remaining};
}
function predict(model,h,action){
  const cols=model.models[action];
  if(!cols||h.length!==model.dimension)throw Error('Model/action mismatch');
  const y=Array(model.dimension).fill(0);
  for(let i=0;i<h.length;i++)for(let j=0;j<y.length;j++)y[j]+=h[i]*cols[i][j];
  return H.unit(y)||h.slice();
}
function policy(model,o){
  if(o.distance<=.18||o.speed>0&&o.distance<.18+o.speed**2/6+.2*o.speed)return 'brake';
  let best='coast',score=o.heading_alignment;
  if(o.heading_alignment<.9995){
    for(const a of model.actions){
      const h=predict(model,o.heading,a),alignment=H.dot(h,o.delta)/Math.max(o.distance,1e-12);
      if(alignment>score+1e-5){score=alignment;best=a;}
    }
    if(best!=='coast'&&score-o.heading_alignment>.0005)return o.speed>.01?'brake':best;
    if(o.heading_alignment<.5)return o.speed>0?'brake':'coast';
  }
  return o.speed<2.8?'thrust':'coast';
}
function run(geometry,steering='native',seeds=[211,223,227],limit=256,record=false){
  if(!Array.isArray(seeds)||!seeds.length||seeds.length>16||new Set(seeds).size!==seeds.length)throw Error('Invalid evaluation seeds');
  const d=H.describe(geometry),probe=D.instrument({geometry,steering,budget:8192});
  const model=fit(probe);
  // Freeze model before evaluation. The analytic baseline is separate.
  const learned=seeds.map(seed=>B.episode(geometry,steering,seed,o=>policy(model,o),limit,record));
  const teacher=seeds.map(seed=>B.episode(geometry,steering,seed,B.teacher,limit,record));
  return {schema:'octo.geometry.system_identification/1',geometry,steering,model,learned,teacher,
    scope:'one normalized linear layer per actuator, calibrated from observations; symbolic action selection; not end-to-end ANN or native SNN'};
}
if(require.main===module){
  const fs=require('node:fs'),geometry=process.argv[2]||'octonion',out=process.argv[3];
  if(!out)throw Error('Usage: node tools/geometry-system-id.cjs GEOMETRY NEW_OUTPUT.json [native|plane]');
  const r=run(geometry,process.argv[4]||'native',[211,223,227],256,true);
  fs.writeFileSync(out,JSON.stringify(r),{flag:'wx'});
  console.log(r.geometry,r.model.probes,r.learned.map(x=>({seed:x.seed,success:x.success,distance:x.distance})));
}
module.exports={fit,predict,policy,run};
