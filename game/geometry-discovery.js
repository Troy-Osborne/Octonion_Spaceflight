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
    // Measure basis squares without assuming a distinguished scalar axis.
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
// Learn a multiplication tensor by measuring n² basis products, then
// generalize bilinearly. These are the declared finite-dimensional algebras;
// observations alone do not prove a completely unknown system is bilinear.
function learnTable(probe){
  const d=probe.describe(),n=d.dimension,E=Array.from({length:n},(_,i)=>basis(n,i));
  requireOK(d.remaining>=n*n,'Insufficient table budget');
  return {schema:'octo.geometry.product_table/1',dimension:n,table:E.map(a=>E.map(b=>probe.multiply(a,b)))};
}
function sparse(v){return v.flatMap((x,i)=>x?[[i,x]]:[]);}
function product(model,a,b){
  const n=model.dimension;requireOK([a,b].every(v=>Array.isArray(v)&&v.length===n&&v.every(x=>Number.isFinite(x)&&Math.abs(x)<=1024)),'Invalid vector');
  const r=Array(n).fill(0);
  for(const [i,x] of sparse(a))for(const [j,y] of sparse(b)){
    const p=model.table[i][j];for(let k=0;k<n;k++)r[k]+=x*y*p[k];
  }
  return r;
}
function analyzeTable(model,maxZeroTests=100000){
  requireOK(Number.isInteger(maxZeroTests)&&maxZeroTests>=0&&maxZeroTests<=100000,'Invalid search limit');
  const n=model.dimension,E=Array.from({length:n},(_,i)=>basis(n,i)),T=model.table;
  // Test all basis triples using the fitted tensor, not further probes.
  let witness=null,triples=0;
  outer:for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++){
    const l=product(model,T[i][j],E[k]),r=product(model,E[i],T[j][k]);triples++;
    if(H.norm(H.sub(l,r))>1e-9){witness={i,j,k,left:l,right:r};break outer;}
  }
  // For these signed/permuted basis systems the unit is a sum of at most
  // two signed basis vectors. Search this restricted language; do not
  // assert absence of an identity if an arbitrary algebra fails it.
  const isUnit=v=>E.every(e=>H.norm(H.sub(product(model,v,e),e))<1e-9&&H.norm(H.sub(product(model,e,v),e))<1e-9);
  const candidates=E.flatMap(e=>[e,H.scale(e,-1)]);
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(const a of [-1,1])for(const b of [-1,1])
    candidates.push(H.add(H.scale(E[i],a),H.scale(E[j],b)));
  const identity=candidates.find(isUnit)||null;
  // Sparse candidate search for zero divisors, retaining real witnesses.
  // Basis pairs first (matrices), then balanced two-coordinate pairs.
  let zeroDivisor=null,tests=0;
  // Fix the first nonzero coefficient positive: overall signs don't
  // affect whether a product vanishes.
  const positive=E.slice();
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(const sign of [-1,1])positive.push(H.add(E[i],H.scale(E[j],sign)));
  // Deterministic permutation of pairs; avoid spending all the budget on
  // the first operand in 32D. A miss is not a nonexistence proof.
  const count=positive.length, total=count*count;
  let stride=7919;const gcd=(a,b)=>b?gcd(b,a%b):a;while(gcd(stride,total)!==1)stride+=2;
  for(let t=0;t<Math.min(total,maxZeroTests);t++){
    const k=(t*stride)%total,a=positive[Math.floor(k/count)],b=positive[k%count];tests++;
    if(H.norm(product(model,a,b))<1e-9){zeroDivisor={a,b};break;}
  }
  return {schema:'octo.geometry.table_analysis/1',dimension:n,associativity:witness?'counterexample':'basis_verified_on_fitted_table',associator:witness,triples,identity,zeroDivisor,zeroTests:tests,zeroDivisorStatus:zeroDivisor?'counterexample_to_no_zero_divisors':'not_found_in_bounded_search'};
}
// Infer the linear span of observed steering trajectories, without
// exposing the native coordinate frame or assuming full controllability.
function discoverSpan(probe,maxDepth=3){
  requireOK(Number.isInteger(maxDepth)&&maxDepth>=0&&maxDepth<=8,'Invalid span depth');
  const d=probe.describe(),n=d.dimension,basisVectors=[],frontier=[];
  function add(v){
    let x=v.slice();for(const b of basisVectors)x=H.sub(x,H.scale(b,H.dot(x,b)));
    const u=H.unit(x);if(H.norm(x)<1e-8||!u)return false;
    basisVectors.push(u);frontier.push(v);return true;
  }
  add(basis(n,0));let used=0,depth=0,exhausted=false;
  for(;depth<maxDepth&&frontier.length&&basisVectors.length<n;depth++){
    const level=frontier.splice(0);
    for(const h of level)for(const a of d.actions){
      if(used>=d.remaining){exhausted=true;break;}
      if(basisVectors.length===n)break;
      add(probe.turn(h,a));used++;
    }
    if(exhausted)break;
  }
  return {schema:'octo.geometry.span/1',dimension:n,rank:basisVectors.length,basis:basisVectors,depth,probes:used,exhausted,
    scope:'linear span of sampled headings, not nonlinear reachability or controllability proof'};
}
const api={instrument,characterize,basis,learnTable,product,analyzeTable,discoverSpan};
if(typeof module!=='undefined')module.exports=api;else root.GeometryDiscovery=api;
})(globalThis);
