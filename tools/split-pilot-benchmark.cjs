'use strict';
const H=require('../game/hypercomplex.js'),D=require('../game/geometry-discovery.js'),S=require('./geometry-system-id.cjs'),B=require('./geometry-benchmark.cjs'),P=require('../game/split-pilot.js');
const seeds=[401,409,419,421,431,433,439,443,449,457,461,463];
function run(panel=seeds){
 const model=S.fit(D.instrument({geometry:'split-quaternion',budget:256}));
 return panel.map(seed=>{
 const e=H.create({geometry:'split-quaternion',seed,limit:512}),p=P.createPilot({model,predict:S.predict});let o=e.observe(),targetQ=P.Q(o.target),minQ=1,actions=[];
 while(!o.done){const a=p.action(o);actions.push(a);o=e.step(a);minQ=Math.min(minQ,P.Q(o.heading));}
 const baseline=B.episode('split-quaternion','native',seed,B.teacher,512);
 return {seed,targetQ,success:o.success,distance:o.distance,steps:o.step,minQ,baselineSuccess:baseline.success,baselineDistance:baseline.distance,actions};
 });
}
if(require.main===module){const file=process.argv[2];if(!file)throw Error('Supply a new evidence filename');require('node:fs').writeFileSync(file,JSON.stringify({schema:'octo.split.pilot_trials/1',trials:run()},null,2),{flag:'wx'});}
module.exports={run};
