'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),S=require('../game/split-showcase.js'),{build}=require('./build_split_showcase.cjs');
require('../game/split-showcase-data.js');
async function main(){
 const html=fs.readFileSync(path.join(__dirname,'../game/split-showcase.html'),'utf8');
 if(html!==build())throw Error('HTML bundle does not match its source files');
 const f=S.replay(globalThis.SplitShowcaseData);console.log('PASS: recorded native trajectory, '+f.length+' states, distance '+f.at(-1).distance.toFixed(6));
 console.log('PASS: self-contained HTML bundle ('+Buffer.byteLength(html)+' bytes)');
 if(process.argv[2]){
  const url=new URL(process.argv[2]);if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.search||url.hash)throw Error('Use a public HTTP(S) origin, without credentials, query or fragment');
  const res=await fetch(new URL('/split-showcase.html',url),{signal:AbortSignal.timeout(8000),redirect:'error'});if(!res.ok||!res.headers.get('content-type')?.includes('text/html'))throw Error('Preview HTTP '+res.status+' or wrong content type');
  const remote=await res.text(),sha=s=>crypto.createHash('sha256').update(s).digest('hex');if(sha(remote)!==sha(html))throw Error('Server preview differs from local checkout. Rebuild the flight container and check branch.');
  console.log('PASS: served preview matches local bytes');
 }
 console.log('Browser rendering and video encoder must be confirmed by the on-page startup checks.');
}
main().catch(e=>{console.error('FAIL: '+e.message);process.exitCode=1;});
