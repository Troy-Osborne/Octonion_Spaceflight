'use strict';
// Offline native navigation only. Hidden mapping is confined to the actuator wrapper
// and scoring; the estimator receives observations and its own command history.
const L=require('./navigation-lab.cjs');
const F=require('../game/flight-core.js');
const theta=.48*12/60, N=7, tol=1e-8;
const indices=Array.from({length:N},(_,i)=>i);
const identity=()=>indices.map(i=>i+1);
const frame0=()=>Array.from({length:8},(_,i)=>Array.from({length:8},(_,j)=>+(i===j)));
const turn=(i,s)=>'turn-'+(i+1)+(s>0?'+':'-');
const rotated=(frame,k)=>frame.map(v=>F.om(v,F.ou(Math.abs(k),Math.sign(k)*theta)));
const project=(frame,d)=>frame.map(v=>F.dot(v,d));
const error=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const validate=m=>Array.isArray(m)&&m.length===N&&m.every(k=>Number.isInteger(k)&&Math.abs(k)>=1&&Math.abs(k)<=N)&&new Set(m.map(Math.abs)).size===N;
function candidates(frame,target,observed,allowed){
  const scale=Math.max(F.norm(target),1e-12);
  return allowed.map(k=>({k,frame:rotated(frame,k)})).map(x=>({...x,error:error(project(x.frame,target),observed)/scale})).sort((a,b)=>a.error-b.error);
}
function infer(frame,target,observed,allowed){
  const ranked=candidates(frame,target,observed,allowed);
  return ranked.length&&ranked[0].error<=tol&&(ranked.length===1||ranked[1].error>tol)?ranked[0]:null;
}
function episode(seed,mapping,mode='single',family='sign',limit=128,active=7,orientation=null){
  if(!validate(mapping)||!['single','paired','directed'].includes(mode)||!['sign','permutation'].includes(family)||
     !Number.isInteger(active)||active<1||active>7||!['greedy','lookahead','lookahead3',null].includes(orientation))throw Error('invalid condition');
  if(family==='sign'&&(mapping.some((k,i)=>Math.abs(k)!==i+1)||mapping.slice(active).some((k,i)=>k!==active+i+1)))throw Error('unexpected sign mapping');
  if(family==='permutation'&&active!==7)throw Error('permutation needs seven axes');
  const env=L.create(seed,limit);let o=env.observe(),frame=frame0(),target=o.local_delta.slice();
  const learned=identity().map((k,i)=>i<active?null:k),trace=[];
  let probes=0,diagnosisFailure=null;
  const act=(i,s,diagnostic)=>{
    const cmd=turn(i,s),actual=mapping[i]*s;
    o=env.step(turn(Math.abs(actual)-1,Math.sign(actual)));
    trace.push({command:cmd,diagnostic,observation:o});
    if(diagnostic)probes++;
  };
  const start=process.cpuUsage();
  while(learned.includes(null)&&!o.done){
    if(Math.abs(o.speed)>1e-10){diagnosisFailure='not stationary';break;}
    const unknown=indices.filter(i=>learned[i]===null);
    let i=unknown[0],s=1;
    if(mode==='directed'){
      i=unknown.reduce((a,b)=>Math.abs(o.turn_alignment[b])>Math.abs(o.turn_alignment[a])?b:a);
      s=Math.sign(o.turn_alignment[i])||1;
    }
    const axes=family==='sign'?[i+1]:identity().filter(k=>!learned.some(v=>Math.abs(v)===k));
    const allowed=axes.flatMap(k=>[k,-k]);
    act(i,s,true);
    const first=infer(frame,target,o.local_delta,allowed);
    if(!first){diagnosisFailure='no unique model match';break;}
    frame=first.frame;
    if(mode==='paired'){
      if(o.done){diagnosisFailure='budget before pair';break;}
      act(i,-s,true);
      const back=infer(frame,target,o.local_delta,allowed);
      if(!back||back.k!==-first.k){diagnosisFailure='opposing observation mismatch';break;}
      frame=back.frame;
    }
    learned[i]=first.k*s;
  }
  // Scoring only: no hidden signs used in the learned policy.
  const exact=learned.every((k,i)=>k===mapping[i]),diagnosticAlignment=o.local_delta[0]/o.distance;
  let terminal=diagnosisFailure||'diagnosis only';
  function choices(h){return identity().flatMap(k=>[k,-k]).map(k=>{
    const next=F.om(h,F.ou(Math.abs(k),Math.sign(k)*theta));
    return {k,h:next,p:F.dot(next,target)/F.norm(target)};
  });}
  if(orientation&&learned.every(k=>k!==null)&&!diagnosisFailure){
    const depth=orientation==='greedy'?1:orientation==='lookahead'?2:3;
    while(!o.done&&o.local_delta[0]/o.distance<.996){
      const p=o.local_delta[0]/o.distance;
      let best={p,actions:[]};
      // Prefer one improving move. Only search deeper when greedy is stuck.
      // Plans are model predictions, not extra simulator observations.
      for(let d=1;d<=depth&&!best.actions.length&&o.step+d<=limit;d++){
        function visit(h,remaining,actions){
          for(const a of choices(h)){
            const next=[...actions,a.k];
            if(remaining===1){if(a.p>best.p+1e-12)best={p:a.p,actions:next};}
            else visit(a.h,remaining-1,next);
          }
        }
        visit(frame[0],d,[]);
      }
      if(!best.actions.length){terminal='depth-'+depth+' plateau';break;}
      for(const k of best.actions){
        const j=learned.findIndex(v=>Math.abs(v)===Math.abs(k));
        act(j,Math.sign(k*learned[j]),false);
        frame=rotated(frame,k);
        if(o.done||o.local_delta[0]/o.distance>=.996)break;
      }
    }
    if(o.local_delta[0]/o.distance>=.996)terminal='aligned';
    else if(o.done)terminal='budget';
  }
  const cpu=process.cpuUsage(start);
  return {seed,mapping,mode,family,active,orientation,exact,learned,probes,
    steps:o.step,observations:o.step+1,diagnosisFailure,diagnosticAlignment,
    alignment:o.local_delta[0]/o.distance,terminal,cpu_us:cpu.user+cpu.system,trace};
}
function signs(n,mask){return identity().map((k,i)=>i<n&&(mask&(1<<i))?-k:k);}
function permutation(seed){
  let x=seed>>>0;const rnd=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
  const a=identity();for(let i=6;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a.map(k=>rnd()<.5?-k:k);
}
const seeds=[10007,987654321,2147483647,4000000001];
function campaign(){
  const rows=[];
  function add(seed,m,mode,family,n,orient=null){const {trace,...r}=episode(seed,m,mode,family,128,n,orient);rows.push(!r.exact||(orient&&r.terminal!=='aligned')?{...r,trace}:r);}
  for(let n=1;n<=7;n++)for(let mask=0;mask<2**n;mask++)for(const seed of seeds)
    for(const mode of ['single','paired','directed'])add(seed,signs(n,mask),mode,'sign',n);
  const maps=new Map();for(let j=0;maps.size<64;j++){const m=permutation(70001+7919*j);maps.set(m.join(','),m);}
  for(const m of maps.values())for(const seed of seeds)for(const mode of ['single','paired'])add(seed,m,mode,'permutation',7);
  for(let mask=0;mask<128;mask+=8)for(const seed of seeds)for(const orient of ['greedy','lookahead','lookahead3'])
    add(seed,signs(7,mask),'single','sign',7,orient);
  // The first panel exposed fixed-angle plateaus; assess the three-step extension separately.
  const fresh=[314159265,2718281828,1234567890,3735928559];
  for(let mask=3;mask<128;mask+=8)for(const seed of fresh)for(const orient of ['greedy','lookahead','lookahead3'])
    add(seed,signs(7,mask),'single','sign',7,orient);
  const groups={};
  for(const r of rows){
    const key=[r.family,r.active,r.mode,r.orientation||'diagnosis',...(r.orientation?[fresh.includes(r.seed)?'fresh':'development']:[])].join('/');
    const g=groups[key]||={n:0,exact:0,aligned:0,probes:0,steps:0,cpu_us:0,terminal:{}};
    g.n++;g.exact+=+r.exact;g.aligned+=+(r.alignment>=.996);g.probes+=r.probes;g.steps+=r.steps;g.cpu_us+=r.cpu_us;
    g.terminal[r.terminal]=(g.terminal[r.terminal]||0)+1;
  }
  return {schema:'octo.signed_axis/2',seeds,fresh_orientation_seeds:fresh,groups,rows};
}
if(require.main===module){
  const r=campaign();console.log(JSON.stringify({schema:r.schema,seeds:r.seeds,fresh_orientation_seeds:r.fresh_orientation_seeds,groups:r.groups},null,2));
  if(process.argv[2])require('node:fs').writeFileSync(process.argv[2],JSON.stringify(r)+'\n',{flag:'wx'});
}
module.exports={episode,campaign,infer,signs,permutation};
