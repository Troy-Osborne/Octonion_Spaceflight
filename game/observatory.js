(function(root){'use strict';
const G=typeof module!=='undefined'?require('./core.js'):root.Game,F=G.F;
const MAX_PANES=4;
function profile(raw={}){const ax=(x,d)=>Number.isInteger(x)&&x>=0&&x<8?x:d,number=(x,d,l,h)=>Number.isFinite(x)?G.clamp(x,l,h):d;let a=ax(raw.a,0),b=ax(raw.b,3);if(a===b)b=(a+1)%8;return {a,b,frame:raw.frame==='world'?'world':'ship',mode:['slice','survey','ray'].includes(raw.mode)?raw.mode:'slice',sign:raw.sign===-1?-1:1,range:number(raw.range,12,1,80),width:number(raw.width,1,.1,12),zoom:number(raw.zoom,1,.35,18)}}
function basis(ship,p){return p.frame==='world'?Array.from({length:8},(_,i)=>G.axis(i)):ship.frame}
// Grid coordinates are exact scalar projections; hidden depth is never treated as zero.
function observe(ship,raw,objects=G.contacts){const p=profile(raw),B=basis(ship,p),origin=ship.p,third=Array.from({length:8},(_,i)=>i).find(i=>i!==p.a&&i!==p.b),d=F.mul(B[p.a],p.sign),u=B[p.b],v=B[third],out=[];
 for(const o of objects){const delta=F.sub(o.p,origin),dist=F.norm(delta);if(dist>p.range||dist<1e-9)continue;let x=F.dot(delta,B[p.a]),y=F.dot(delta,B[p.b]),depth=Math.sqrt(Math.max(0,dist*dist-x*x-y*y));if(p.mode==='slice'&&depth>p.width+o.r)continue;if(p.mode==='ray'){let z=F.dot(delta,d);if(z<=0)continue;x=F.dot(delta,u)/z*p.zoom;y=F.dot(delta,v)/z*p.zoom;if(Math.abs(x)>1||Math.abs(y)>1)continue;const ray=F.unit(F.add(d,F.add(F.mul(u,x/p.zoom),F.mul(v,y/p.zoom))));const hit=G.rayHit(origin,ray,objects,p.range);if(hit?.object.id!==o.id)continue;}else {x=x/p.range;y=y/p.range;}out.push({id:o.id,name:o.name,p:o.p.slice(),kind:o.kind,color:o.color,x,y,dist,depth});}return out.sort((a,b)=>a.dist-b.dist||a.id.localeCompare(b.id));}
function registry(s){return s.radar||(s.radar={});}
function mark(s,id,source){const o=G.objects(s).find(c=>c.id===id);if(!o||!s.aboard)return false;G.select(s,o);const r=registry(s),src=String(source||'terminal').slice(0,100);let old=r[id],sources=old?[...old.sources]:[];if(!sources.includes(src))sources.push(src);r[id]={id:o.id,name:o.name,p:o.p.slice(),kind:o.kind,color:o.color,firstTick:old?.firstTick??s.tick,lastTick:s.tick,sources:sources.slice(-12)};return true;}
function markObserved(s,id,p,source){if(!s.aboard||!observe(s.ship,p,G.objects(s)).some(o=>o.id===id))return false;return mark(s,id,source)}
function unmark(s,id){if(!Object.hasOwn(registry(s),id))return false;delete s.radar[id];return true}
function list(s){return Object.values(registry(s)).sort((a,b)=>b.lastTick-a.lastTick||a.id.localeCompare(b.id))}
// Preview only: a tangent at the current position, not an orbit controller.
function tangent(ship,target){const radial=F.sub(target,ship.p),distance=F.norm(radial);if(distance<1e-8)return null;const r=F.mul(radial,1/distance);let t=F.sub(ship.h,F.mul(r,F.dot(ship.h,r)));if(F.norm(t)<1e-8){let b=ship.frame.slice().sort((a,b)=>Math.abs(F.dot(a,r))-Math.abs(F.dot(b,r)))[0];t=F.sub(b,F.mul(r,F.dot(b,r)))}return F.unit(t);}
const api={MAX_PANES,profile,observe,mark,markObserved,unmark,list,tangent};if(typeof module!=='undefined')module.exports=api;else root.Observatory=api;
})(globalThis);
