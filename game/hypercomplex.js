/* Algebraic flight research modes. Real coordinate ordering is part of the API. */
(function(root){'use strict';
const zero=n=>Array(n).fill(0),basis=(n,i)=>zero(n).map((_,j)=>+(j===i));
const add=(a,b)=>a.map((x,i)=>x+b[i]),scale=(a,s)=>a.map(x=>x*s),sub=(a,b)=>add(a,scale(b,-1)),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>Math.hypot(...a);
const unit=a=>{const n=norm(a);return n>1e-12&&Number.isFinite(n)?scale(a,1/n):null;};
const conjugate=a=>a.map((x,i)=>i?-x:x);
// (a,b)(c,d)=(ac+gamma*conj(d)b, da+b*conj(c)).
// gamma=-1 normally; +1 at the second doubling for split H.
function cd(x,y,split=false){
  if(x.length===1)return [x[0]*y[0]];
  const n=x.length/2,a=x.slice(0,n),b=x.slice(n),c=y.slice(0,n),d=y.slice(n);
  const m=(u,v)=>cd(u,v,split),g=split&&x.length===4?1:-1;
  return [...add(m(a,c),scale(m(conjugate(d),b),g)),...add(m(d,a),m(b,conjugate(c)))];
}
function matrix(x,y){
  const a=Array.from({length:4},(_,i)=>x.slice(4*i,4*i+4)),b=Array.from({length:4},(_,i)=>y.slice(4*i,4*i+4));
  return [0,1,2,3].flatMap(i=>{const r=i>>1,c=i&1;return add(cd(a[2*r],b[c]),cd(a[2*r+1],b[2+c]));});
}
// Real Clifford Cl(3,0): bitmask basis, e1²=e2²=e3²=+1.
function clifford(a,b){
  const out=zero(8);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    let sign=1;for(let k=0;k<3;k++)if(i&(1<<k))for(let l=0;l<k;l++)if(j&(1<<l))sign=-sign;
    out[i^j]+=sign*a[i]*b[j];
  }
  return out;
}
// Compile bilinear products from the small reference multiplications.
// Every basis-pair product is zero or a signed basis vector here.
function compiled(n,ref){
  const table=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>{
    const v=ref(basis(n,i),basis(n,j));return v.flatMap((x,k)=>x?[[k,x]]:[]);
  }));
  return (a,b)=>{const o=zero(n);for(let i=0;i<n;i++)if(a[i])for(let j=0;j<n;j++)if(b[j])for(const [k,c] of table[i][j])o[k]+=a[i]*b[j]*c;return o;};
}
const scalar=(n)=>basis(n,0),mi=add(basis(16,0),basis(16,12));
const cdMode=(id,label,n,split=false)=>({id,label,n,multiply:compiled(n,(a,b)=>cd(a,b,split)),identity:scalar(n),
  generators:Array.from({length:n-1},(_,i)=>basis(n,i+1)),quadratic:a=>a.reduce((s,x,i)=>s+x*x*(split&&i>=2?-1:1),0),
  metric:split?'split signature (2,2)':'positive coordinate quadratic form',
  native:split?'boost/rotation with Euclidean heading normalization':n>8?'normalized algebra product; not an isometry':'norm-preserving right multiplication'});
const registry=Object.freeze({
  quaternion:cdMode('quaternion','Quaternion',4),
  octonion:cdMode('octonion','Octonion',8),
  sedenion:cdMode('sedenion','Sedenion',16),
  'cd-32':cdMode('cd-32','32D Cayley–Dickson',32),
  'clifford-3':{id:'clifford-3',label:'Clifford Cl(3,0)',n:8,multiply:compiled(8,clifford),identity:scalar(8),generators:Array.from({length:7},(_,i)=>basis(8,i+1)),quadratic:a=>dot(a,a),metric:'Euclidean coefficient norm squared',native:'normalized right geometric product; boosts for square +1 generators'},
  'split-quaternion':cdMode('split-quaternion','Split quaternion',4,true),
  'matrix-quaternion':{id:'matrix-quaternion',label:'2 × 2 quaternion matrices',n:16,multiply:compiled(16,matrix),identity:mi,
    generators:[sub(basis(16,0),basis(16,12)),...Array.from({length:16},(_,i)=>i).filter(i=>i!==0&&i!==12).map(i=>basis(16,i))],
    quadratic:a=>dot(a,a),metric:'Frobenius coordinate norm squared',native:'normalized right matrix product; not an isometry'},
  'euclidean-8':{id:'euclidean-8',label:'Euclidean control (8D)',n:8,multiply:(a,b)=>cd(a,b),identity:scalar(8),
    generators:Array.from({length:7},(_,i)=>basis(8,i+1)),quadratic:a=>dot(a,a),metric:'Euclidean',native:'coordinate-plane steering; octonion pattern generator only'}
});
function mode(id){if(typeof id!=='string'||!Object.hasOwn(registry,id))throw Error('Unknown geometry');return registry[id];}
function describe(id){
  const m=mode(id);return {id:m.id,label:m.label,dimension:m.n,metric:m.metric,steering:m.native,
    actions:['coast','thrust','brake',...m.generators.flatMap((_,i)=>['turn-'+(i+1)+'+','turn-'+(i+1)+'-'])],
    coordinate_order:m.id==='matrix-quaternion'?'row-major Q00,Q01,Q10,Q11; each real,i,j,k':m.id==='clifford-3'?'blade bitmask 0..7: 1,e1,e2,e12,e3,e13,e23,e123':'Cayley-Dickson recursive pair order',
    generators:m.generators.map(v=>v.slice()),distance:'Euclidean coordinate distance',dt:.2};
}
function turn(id,h,index,sign,steering='native'){
  const m=mode(id),theta=sign*.16;
  if(!Number.isInteger(index)||index<1||index>=m.n||![-1,1].includes(sign)||!['native','plane'].includes(steering))throw Error('Invalid turn');
  if(!Array.isArray(h)||h.length!==m.n||!h.every(Number.isFinite)||Math.abs(norm(h)-1)>1e-6)throw Error('Invalid heading');
  if(steering==='plane'||id==='euclidean-8'){
    const v=h.slice(),c=Math.cos(theta),s=Math.sin(theta);
    v[0]=c*h[0]-s*h[index];v[index]=s*h[0]+c*h[index];return v;
  }
  const g=m.generators[index-1],boost=(id==='split-quaternion'&&index>=2)||(id==='clifford-3'&&[1,2,4].includes(index));
  const factor=add(scale(m.identity,boost?Math.cosh(theta):Math.cos(theta)),scale(g,boost?Math.sinh(theta):Math.sin(theta)));
  // Direction-only simulation: never divide by an indefinite norm or assume
  // sedenion/matrix multiplication is a Euclidean isometry.
  return unit(m.multiply(h,factor))||h.slice();
}
const rng=seed=>{let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};};
function hash(seed,id,cell){let h=(seed^2166136261)>>>0;for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;for(const x of cell)h=Math.imul(h^(x>>>0),16777619)>>>0;return h;}
const cellOf=p=>p.map(x=>Math.floor(x/8+.5));
function cellRecipe(id,seed,cell){
  const m=mode(id);if(!Array.isArray(cell)||cell.length!==m.n||!cell.every(x=>Number.isInteger(x)&&Math.abs(x)<=1e6))throw Error('Invalid cell');
  const r=rng(hash(seed,id,cell)),p=cell.map(x=>8*x+(r()-.5)*1.5);
  const a=unit(zero(m.n).map(()=>r()*2-1))||basis(m.n,0),b=unit(zero(m.n).map(()=>r()*2-1))||basis(m.n,1);
  const family=r()<.25?'relay':['sedenion','cd-32'].includes(id)?'annihilation-lattice':id==='split-quaternion'?'null-cone-ribbons':id==='matrix-quaternion'?'matrix-braids':id==='clifford-3'?'blade-orbits':'product-orbits';
  return {id:id+':'+seed+':'+cell.join(','),family,p,a,b,phase:r()*6.283185307179586};
}
function neighborhood(id,seed,p){
  const c=cellOf(p),cells=[c];for(let i=0;i<c.length;i++)for(const sign of [-1,1]){const v=c.slice();v[i]+=sign;cells.push(v);}
  return cells.map(v=>cellRecipe(id,seed,v));
}
// Recursive product orbit with explicit parenthesization, bounded amplitude.
// These are algebra-driven procedural shapes, not geodesic manifolds or exact Julia sets.
function shape(id,f,quality='low'){
  const m=mode(id),n=quality==='high'?96:48,pts=[];
  let z=f.a.slice();
  if(f.family==='null-cone-ribbons'){
    for(let i=0;i<n;i++){const t=f.phase+i*2*Math.PI/n,u=2*t+.4*Math.sin(3*t);pts.push(add(f.p,scale([Math.cos(t),Math.sin(t),Math.cos(u),Math.sin(u)],1.2)));}
    return pts;
  }
  if(f.family==='annihilation-lattice'){
    const u=unit(add(basis(m.n,3),basis(m.n,10))),v=unit(sub(basis(m.n,6),basis(m.n,15)));
    // Both nonzero and u*v=0 in the embedded 16D subalgebra. Near-pair
    // perturbations expose cancellation, not a claimed full zero-divisor locus.
    for(let i=0;i<n;i++){const t=f.phase+i*2*Math.PI/n,eps=.5*Math.sin(3*t);
      const x=add(u,scale(f.a,eps*Math.cos(t))),y=add(v,scale(f.b,eps*Math.sin(t)));
      const w=m.multiply(x,y);
      pts.push(add(f.p,scale(add(w,scale(u,.25*Math.cos(t))),2.4)));
    }
    return pts;
  }
  if(f.family==='matrix-braids'){
    // Rank-one Hermitian projectors P=uu*, u=(q cos t,r sin t), |u|=1.
    const q=unit(f.a.slice(0,4))||basis(4,0),r=unit(f.b.slice(0,4))||basis(4,0);
    for(let i=0;i<n;i++){const t=f.phase+i*2*Math.PI/n,u=scale(q,Math.cos(t)),v=scale(r,Math.sin(t));
      const P=[...cd(u,conjugate(u)),...cd(u,conjugate(v)),...cd(v,conjugate(u)),...cd(v,conjugate(v))];
      pts.push(add(f.p,scale(sub(P,scale(mi,.5)),2.4)));
    }
    return pts;
  }
  for(let i=0;i<n;i++){
    const t=f.phase+i*.23;
    const left=m.multiply(z,f.b),right=m.multiply(f.a,m.multiply(z,f.b));
    const mix=add(scale(left,Math.cos(t)),scale(right,Math.sin(t)));
    z=unit(add(mix,scale(f.a,.17)))||f.a.slice();
    const radial=1.2+.65*Math.sin(t*2);
    pts.push(add(f.p,scale(z,radial)));
  }
  return pts;
}
function create({geometry='octonion',seed=42,limit=512,steering='native',task='navigate'}={}){
  const m=mode(geometry),d=describe(geometry);
  if(!Number.isInteger(seed)||seed<0||seed>4294967295||!Number.isInteger(limit)||limit<1||limit>4096||!['native','plane'].includes(steering)||!['navigate','explore'].includes(task))throw Error('Invalid episode');
  let p=zero(m.n),h=unit(m.identity),speed=0,step=0,done=false,contacts=[],last=null;
  const r=rng(seed),target=scale(unit(zero(m.n).map(()=>r()*2-1))||basis(m.n,0),5);
  function world(){
    const k=cellOf(p).join(',');if(last!==k){last=k;contacts=neighborhood(geometry,seed,p);}
    return {schema:'octo.geometry.world/1',geometry,seed,cell:cellOf(p),contacts:contacts.map(f=>({...f,p:f.p.slice(),a:f.a.slice(),b:f.b.slice()}))};
  }
  function observe(){
    const delta=sub(target,p),distance=norm(delta);
    return {schema:'octo.geometry.observation/1',geometry,seed,steering,task,step,position:p.slice(),heading:h.slice(),target:target.slice(),delta,distance,speed,
      heading_alignment:dot(h,delta)/Math.max(distance,1e-12),quadratic:m.quadratic(h),done,success:distance<=.18&&speed<=.2};
  }
  function advance(action){
    if(done||!d.actions.includes(action))throw Error('Invalid action or ended episode');
    const before=observe();
    if(action.startsWith('turn-'))h=turn(geometry,h,Number(action.slice(5,-1)),action.endsWith('+')?1:-1,steering);
    if(action==='thrust')speed=Math.min(3,speed+.2);
    if(action==='brake')speed=Math.max(0,speed-.6);
    p=add(p,scale(h,speed*.2));step++;
    let o=observe();done=step>=limit||(task==='navigate'&&o.success)||o.distance>2048;o=observe();
    return {...o,reward:before.distance-o.distance-.002*speed+(o.success&&!before.success?5:0)};
  }
  return {describe:()=>({...d,steering_mode:steering,task,limit}),observe,step:advance,world};
}
function multiply(id,a,b){const m=mode(id);if(![a,b].every(v=>Array.isArray(v)&&v.length===m.n&&v.every(Number.isFinite)))throw Error('Invalid algebra operands');return m.multiply(a,b);}
const api={multiply,clifford,ids:Object.keys(registry),describe,create,turn,shape,cellRecipe,neighborhood,cellOf,cd,matrix,norm,unit,dot,add,scale,sub};
if(typeof module!=='undefined')module.exports=api;else root.Hypercomplex=api;
})(globalThis);
