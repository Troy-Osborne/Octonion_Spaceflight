/* Seeded symbolic recipes from Prolog; native R8 geometry, bounded CPU sampling. */
(function(root){'use strict';
const families=['trefoil_station','trefoil_world','hopf_harbour','hypermoon'],T=2*Math.PI;
function valid(w){return !!w&&w.version===1&&families.includes(w.family)&&Number.isFinite(w.scale)&&w.scale>=.8&&w.scale<=1.1&&Array.isArray(w.axes)&&w.axes.length===8&&new Set(w.axes).size===8&&w.axes.every(i=>Number.isInteger(i)&&i>=0&&i<8)&&Number.isInteger(w.batch)&&w.batch>=1&&w.batch<=3;}
function curves(port,quality='balanced'){
  const w=port.wonder;if(!valid(w)||!Array.isArray(port.p)||port.p.length!==8||!port.p.every(Number.isFinite))return [];
  const n=quality==='low'?48:quality==='high'?128:80, lines=[],sc=w.scale;
  const world=v=>{const p=port.p.slice();v.forEach((x,i)=>p[w.axes[i]]+=sc*(x+(i===0?3:0)));return p;};
  const line=(f,color)=>lines.push({color,points:Array.from({length:n+1},(_,i)=>world(f(T*i/n)))});
  const knot=t=>[(1.4+.46*Math.cos(3*t))*Math.cos(2*t),(1.4+.46*Math.cos(3*t))*Math.sin(2*t),.46*Math.sin(3*t)];
  // Tube around the classical (2,3) trefoil in its distinguished R3 subspace.
  // Horizontal tangent is never zero (major radius > minor radius).
  function tube(t,v,r){
    const p=knot(t),a=knot(t-.00001),b=knot(t+.00001),d=b.map((x,i)=>x-a[i]),l=Math.hypot(...d),u=d.map(x=>x/l),h=Math.hypot(u[0],u[1]),N=[-u[1]/h,u[0]/h,0],B=[-u[2]*N[1],u[2]*N[0],h];
    return p.map((x,i)=>x+r*(Math.cos(v)*N[i]+Math.sin(v)*B[i]));
  }
  if(w.family==='trefoil_station'||w.family==='trefoil_world'){
    const planet=w.family==='trefoil_world',r=planet?.16:.09,m=quality==='low'?4:8;
    const lift=(p,t)=>[...p,.32*Math.sin(5*t)];
    line(t=>lift(knot(t),t),'#f6d596');
    for(let j=0;j<m;j++)line(t=>lift(tube(t,T*j/m,r),t),planet?'#69e5b8':'#f3b877');
    for(let j=0;j<(quality==='low'?8:16);j++)line(v=>{const t=T*j/(quality==='low'?8:16);return lift(tube(t,v,r),t);},'#83aee0');
  }else if(w.family==='hopf_harbour'){
    // Actual Hopf fibres on S3 in R4: (cos a e^it, sin a e^(it+i phi)).
    for(let j=0;j<(quality==='low'?6:12);j++){const a=.18+1.2*(j%3)/2,phi=T*j/7;line(t=>[1.4*Math.cos(a)*Math.cos(t),1.4*Math.cos(a)*Math.sin(t),1.4*Math.sin(a)*Math.cos(t+phi),1.4*Math.sin(a)*Math.sin(t+phi)],j%2?'#d0a4ff':'#73e8e0');}
  }else{
    // Great and small circles on the unit S3, scaled by 1.4.
    for(let j=0;j<5;j++){const a=(j-2)*.45,b=Math.sqrt(1-a*a);for(let k=0;k<3;k++)line(t=>{const v=[0,0,0,a];v[k]=b*Math.cos(t);v[(k+1)%3]=b*Math.sin(t);return v.map(x=>1.4*x);},'#7dc6ff');}
  }
  return lines;
}
// Eight straight legs around a native 4D/3D structure, starting and ending at its berth.
function circuit(port){
  if(!valid(port.wonder)||!Array.isArray(port.p)||port.p.length!==8||!port.p.every(Number.isFinite))return [];
  const {axes,scale}=port.wonder;
  return Array.from({length:8},(_,i)=>{
    if(i===7)return port.p.slice();
    const t=Math.PI+(i+1)*T/8,p=port.p.slice();
    p[axes[0]]+=3*scale*(1+Math.cos(t));p[axes[3]]+=3*scale*Math.sin(t);return p;
  });
}
const cache=new Map();
function install(){
  const original=root.LivingUI.draw;
  root.LivingUI.draw=function(ctx,s,opts,contacts){
    const hits=original(ctx,s,opts,contacts);
    const quality=opts.quality||'balanced';
    const near=(s.destinations||[]).filter(p=>valid(p.wonder)&&Array.isArray(p.p)&&p.p.length===8).map(p=>({p,d:Math.hypot(...p.p.map((x,i)=>x-s.ship.p[i]))})).filter(x=>x.d<28).sort((a,b)=>a.d-b.d).slice(0,quality==='low'?2:4);
    ctx.save();ctx.lineWidth=quality==='low'?1:1.4;
    for(const {p} of near){
      const key=JSON.stringify([p.id,p.p,p.wonder,quality]);if(!cache.has(key)){if(cache.size>=64)cache.delete(cache.keys().next().value);cache.set(key,curves(p,quality));}
      for(const l of cache.get(key)){
        ctx.strokeStyle=l.color;let prev=null;
        for(const v of l.points){const q=root.Living.project(v,s.ship,opts);if(q&&prev){ctx.globalAlpha=Math.min(q.alpha,prev.alpha)*.8;ctx.beginPath();ctx.moveTo(prev.x,prev.y);ctx.lineTo(q.x,q.y);ctx.stroke();}prev=q;}
      }
    }
    ctx.restore();return hits;
  };
}
const api={valid,curves,circuit,install};if(typeof module!=='undefined')module.exports=api;else root.DedicatedWonders=api;
})(globalThis);
