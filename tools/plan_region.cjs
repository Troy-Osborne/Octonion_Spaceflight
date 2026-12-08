'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const R=require('../game/region.js');
try{
 const [seed='74021',goal='conservation',dest='region-profile.json']=process.argv.slice(2);
 if(!/^\d{1,9}$/.test(seed)||!['conservation','logistics','exploration'].includes(goal))throw Error('Usage: node tools/plan_region.cjs <seed> <conservation|logistics|exploration> [new-output.json]');
 const raw=JSON.parse(execFileSync(process.env.SWIPL||'swipl',['-q','-s',path.join(__dirname,'region_plan.pl'),'--',seed,goal],{encoding:'utf8',timeout:5000,maxBuffer:8192}));
 const clean=R.profile(raw);
 if(raw.version!==1||raw.seed!==clean.seed||raw.preset!==clean.preset||raw.wetness!==clean.wetness||raw.density!==clean.density)throw Error('Invalid Prolog recipe');
 fs.writeFileSync(dest,JSON.stringify(clean,null,2)+'\n',{flag:'wx'});console.log('Created '+dest+'; import from the Aster regional recipe menu.');
}catch(e){console.error(e.message);process.exitCode=1}
