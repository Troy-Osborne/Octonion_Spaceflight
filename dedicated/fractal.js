/* Native real + imaginary components. Finite iteration, not a membership proof. */
(function(root){'use strict';
function escape(c,iterations=24,z0=null){
  if(!Array.isArray(c)||![4,8].includes(c.length)||!c.every(Number.isFinite)||!Number.isInteger(iterations)||iterations<1||iterations>64)throw Error('Invalid fractal parameters');
  if(z0!==null&&(!Array.isArray(z0)||z0.length!==c.length||!z0.every(Number.isFinite)))throw Error('Invalid initial value');
  let z=z0?z0.slice():c.map(()=>0);
  // For arbitrary Julia c, radius max(2, |c|) is a sufficient escape bound.
  const radius=Math.max(2,Math.hypot(...c));
  for(let n=1;n<=iterations;n++){
    let real=z[0],im=0;for(let i=1;i<z.length;i++)im+=z[i]*z[i];
    z=z.map((v,i)=>i===0?real*real-im+c[0]:2*real*v+c[i]);
    if(Math.hypot(...z)>radius)return n;
  }
  return 0;
}
function valid(f){return !!f&&f.version===1&&['quaternion','octonion'].includes(f.family)&&Number.isFinite(f.offset)&&Math.abs(f.offset)<=.4&&f.iterations===24;}
function points(p,quality='balanced'){
  if(!valid(p.fractal)||!Array.isArray(p.p)||p.p.length!==8||!p.p.every(Number.isFinite))return [];
  const n=quality==='low'?9:quality==='high'?17:13,d=p.fractal.family==='quaternion'?4:8,out=[];
  // 3-D Julia slice of a fixed c; other d-3 components are fixed.
  const c=Array(d).fill(0);c[0]=-.36;c[1]=.59;c[d-1]=p.fractal.offset;
  for(let a=0;a<n;a++)for(let b=0;b<n;b++)for(let k=0;k<n;k++){
    const xyz=[a,b,k].map(i=>3*i/(n-1)-1.5),z=Array(d).fill(0);
    z[0]=xyz[0];z[1]=xyz[1];z[d-1]=xyz[2];
    if(d===8)z[4]=p.fractal.offset;
    const e=escape(c,p.fractal.iterations,z);
    if(e===0||e>=7){const v=p.p.slice();v[0]+=3+xyz[0];v[1]+=xyz[1];v[d-1]+=xyz[2];out.push({p:v,e});}
  }
  return out;
}
const cache=new Map();
function install(){
  const original=root.LivingUI.draw;
  root.LivingUI.draw=function(ctx,s,opts,contacts){
    const hits=original(ctx,s,opts,contacts),quality=opts.quality||'balanced';
    const near=(s.destinations||[]).filter(p=>valid(p.fractal)).map(p=>({p,d:Math.hypot(...p.p.map((x,i)=>x-s.ship.p[i]))})).filter(x=>x.d<20).sort((a,b)=>a.d-b.d).slice(0,1);
    ctx.save();
    for(const {p} of near){
      const key=JSON.stringify([p.id,p.fractal,quality]);
      if(!cache.has(key)){if(cache.size>=8)cache.delete(cache.keys().next().value);cache.set(key,points(p,quality));}
      for(const v of cache.get(key)){const q=root.Living.project(v.p,s.ship,opts);if(!q||q.x<0||q.x>960||q.y<0||q.y>600)continue;ctx.globalAlpha=q.alpha*.7;ctx.fillStyle=v.e===0?'#8bead8':v.e>14?'#ead5ff':'#8c9cf9';ctx.fillRect(q.x,q.y,2,2);}
    }
    ctx.restore();return hits;
  };
}
const api={escape,valid,points,install};if(typeof module!=='undefined')module.exports=api;else root.FractalFrontier=api;
})(globalThis);
