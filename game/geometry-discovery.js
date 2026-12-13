/* Bounded data-only algebra and actuator instrumentation. */
(function(root){'use strict';
const H=typeof module!=='undefined'?require('./hypercomplex.js'):root.Hypercomplex;
const basis=(n,i)=>Array.from({length:n},(_,j)=>+(i===j));
const random=seed=>{let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};};
function requireOK(ok,msg){if(!ok)throw Error(msg);}
function instrument({geometry,seed=42,budget=1024,blind=false,steering='native'}){
  const d=H.describe(geometry),n=d.dimension;
  requireOK(Number.isInteger(seed)&&seed>=0&&seed<=4294967295&&Number.isInteger(budget)&&budget>=1&&budget<=8192&&typeof blind==='boolean'&&['native','plane'].includes(steering),'Invalid instrument');
  const rnd=random(seed),perm=Array.from({length:n},(_,i)=>i);
  if(blind)for(let i=n-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[perm[i],perm[j]]=[perm[j],perm[i]];}
  const signs=perm.map(()=>blind&&rnd()<.5?-1:1);
  const toNative=v=>{const r=Array(n).fill(0);for(let i=0;i<n;i++)r[perm[i]]=v[i]*signs[i];return r;};
  const fromNative=v=>perm.map((p,i)=>v[p]*signs[i]);
  let used=0;
  function valid(v){return Array.isArray(v)&&v.length===n&&v.every(x=>Number.isFinite(x)&&Math.abs(x)<=16);}
  function charge(){requireOK(used<budget,'Probe budget exhausted');used++;}
  const actions=d.actions.slice(3);
  function describe(){return {schema:'octo.geometry.instrument/1',dimension:n,actions:actions.slice(),remaining:budget-used,coordinate_frame:blind?'signed-permuted':'native',...(blind?{}:{geometry,steering})};}
  function multiply(a,b){requireOK(valid(a)&&valid(b),'Invalid operands');charge();return fromNative(H.multiply(geometry,toNative(a),toNative(b)));}
  function turn(h,action){requireOK(valid(h)&&Math.abs(H.norm(h)-1)<1e-6&&actions.includes(action),'Invalid heading/action');charge();return fromNative(H.turn(geometry,toNative(h),Number(action.slice(5,-1)),action.endsWith('+')?1:-1,steering));}
  return {describe,multiply,turn};
}
// The observer is given only the probe capability, never the answer label.
// Exhaustive basis tests prove the bilinear commutator/trilinear associator
// vanish on this finite basis up to numerical tolerance. A budget cap allows
// explicit partial/unknown results in larger dimensions.
function characterize(probe,maxTriples=256){
  requireOK(Number.isInteger(maxTriples)&&maxTriples>=0&&maxTriples<=4096,'Invalid triple budget');
  const d=probe.describe(),n=d.dimension,E=Array.from({length:n},(_,i)=>basis(n,i));
  let used=0,commutator=null,associator=null,squareSigns=[],testedPairs=0,testedTriples=0;
  const mul=(a,b)=>{if(used>=d.remaining)throw Error('characterization budget');used++;return probe.multiply(a,b);};
  let exhausted=false;
  try{
    // First discover which signed basis coordinate(s) act as the identity.
    // For matrices it is a sum, so do not assume any single coordinate is 1.
    for(let i=0;i<n;i++)squareSigns.push(mul(E[i],E[i]));
    outer:for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      const ab=mul(E[i],E[j]),ba=mul(E[j],E[i]);testedPairs++;
      if(H.norm(H.sub(ab,ba))>1e-9){commutator={i,j,ab,ba};break outer;}
    }
    // Lexicographic triples can waste all probes on scalar-like axes;
    // try distinct indices first, then the repeated-index cases if budget permits.
    const triples=[];
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++)if(i!==j&&j!==k&&i!==k)triples.push([i,j,k]);
    if(triples.length<maxTriples)for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++)if(i===j||j===k||i===k)triples.push([i,j,k]);
    // Deterministically distribute probes across the distinct triples.
    const distinct=n*(n-1)*(n-2),stride=Math.max(1,Math.floor(distinct/Math.max(1,maxTriples)));
    const indices=[];for(let i=0;i<distinct&&indices.length<maxTriples;i+=stride)indices.push(i);
    for(let i=distinct;i<triples.length&&indices.length<maxTriples;i++)indices.push(i);
    for(const t of indices){const [i,j,k]=triples[t],left=mul(mul(E[i],E[j]),E[k]),right=mul(E[i],mul(E[j],E[k]));testedTriples++;
      if(H.norm(H.sub(left,right))>1e-9){associator={i,j,k,left,right};break;}
    }
  }catch(e){if(e.message!=='characterization budget')throw e;exhausted=true;}
  return {schema:'octo.geometry.characterization/1',dimension:n,probes:used,exhausted,testedPairs,testedTriples,squares:squareSigns,
    commutativity:commutator?'counterexample':testedPairs===n*(n-1)/2?'basis_verified':'unknown',
    associativity:associator?'counterexample':testedTriples===n**3?'basis_verified':'unknown',commutator,associator};
}
const api={instrument,characterize,basis};
if(typeof module!=='undefined')module.exports=api;else root.GeometryDiscovery=api;
})(globalThis);
