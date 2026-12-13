'use strict';
const H=require('../game/hypercomplex.js'),D=require('../game/geometry-discovery.js');
function survey(geometry,seed=42,budget=2048){
  const instrument=D.instrument({geometry,seed,budget,blind:true});
  const publicView=instrument.describe(),evidence=D.characterize(instrument,256);
  return {schema:'octo.geometry.discovery_evidence/1',seed,truth:geometry,publicView,evidence,
    scope:'signed-permuted basis, finite witnesses; no label classification claim'};
}
if(require.main===module){
  const fs=require('node:fs'),out=process.argv[2];
  if(!out)throw Error('Usage: node tools/geometry-discovery.cjs NEW_OUTPUT.json');
  const results=H.ids.map(id=>survey(id));
  fs.writeFileSync(out,JSON.stringify(results,null,2),{flag:'wx'});
  for(const r of results)console.log(r.truth,r.evidence.commutativity,r.evidence.associativity,r.evidence.probes);
}
module.exports={survey};
