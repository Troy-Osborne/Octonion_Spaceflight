'use strict';
const path=require('node:path');
const {execFile}=require('node:child_process');
const F=require('./fractal.js');
const cell=p=>p.map(x=>Math.floor(x/12)),key=c=>c.join(',');
function neighborhood(p,staticPorts){
  const c=cell(p),cells=[c];
  for(let i=0;i<8;i++)for(const sign of [-1,1]){const v=c.slice();v[i]+=sign;cells.push(v);}
  const counts=new Map();
  for(const port of staticPorts)if(port.p){const k=key(cell(port.p));counts.set(k,(counts.get(k)||0)+1);}
  return cells.map(c=>({cell:c,count:counts.get(key(c))||0}));
}
function generate(seed,cells){
  return new Promise((resolve,reject)=>{
    const child=execFile(process.env.SWIPL||'swipl',['-q','-s',path.join(__dirname,'frontier.pl'),'--'],{timeout:3000,maxBuffer:65536},(e,s)=>{
      if(e)return reject(e);
      try{
        const rows=JSON.parse(s),expected=new Map(cells.filter(c=>c.count===0).map(c=>[key(c.cell),c.cell]));
        if(!Array.isArray(rows)||rows.length!==expected.size)throw Error('Incomplete frontier');
        const result=rows.map(r=>{
          const k=key(r.cell),c=expected.get(k);
          if(!c||!F.valid(r.fractal)||!Array.isArray(r.p)||r.p.length!==8||!r.p.every((v,i)=>v===12*c[i]+6))throw Error('Invalid frontier recipe');
          expected.delete(k);
          return {id:'frontier-v1-'+Number(seed)+'-'+k,name:(r.fractal.family==='quaternion'?'Quaternion':'Octonion')+' observatory '+k,p:r.p,kind:'beacon',r:.18,color:'#a7c7ff',frontier:true,fractal:r.fractal};
        });resolve(result);
      }catch(e){reject(e);}
    });
    child.stdin.on('error',reject);child.stdin.end(JSON.stringify({seed:Number(seed),cells}));
  });
}
// One outstanding child, at most one request per second, bounded active set.
// Pins preserve a selected approach/dock/tour across cell changes.
function frontier(seed,staticPorts,onChange,run=generate){
  let active=[],last='',pending=false,next=0,desired='',latestPins=[];
  const cache=new Map();
  function apply(rows,pins){const byId=new Map(rows.map(p=>[p.id,p]));for(const p of active)if(pins.includes(p.id))byId.set(p.id,p);active=[...byId.values()];onChange(active);}
  function update(p,now,pins=[]){
    if(!Array.isArray(p)||p.length!==8||!p.every(x=>Number.isFinite(x)&&Math.abs(x)<1e7))return;
    const k=key(cell(p));desired=k;latestPins=pins.slice();
    if(k===last||pending||now<next)return;
    if(cache.has(k)){last=k;apply(cache.get(k),pins);return;}
    pending=true;next=now+1000;
    Promise.resolve().then(()=>run(seed,neighborhood(p,staticPorts))).then(rows=>{
      if(cache.size>=16)cache.delete(cache.keys().next().value);cache.set(k,rows);
      if(desired===k){last=k;apply(rows,latestPins);}
    }).catch(e=>console.error('Frontier generation:',e.message)).finally(()=>{pending=false;});
  }
  return {update};
}
module.exports={cell,neighborhood,generate,frontier};
