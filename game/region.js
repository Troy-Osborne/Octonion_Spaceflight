/* Deterministic Aster surface landscape. No DOM, no network, no code from recipes. */
(function(root){'use strict';
const bounds={left:-64,right:128,top:-48,bottom:96};
const presets={balanced:{wetness:.46,density:3},wetland:{wetness:.65,density:2},industrial:{wetness:.28,density:4}};
const kinds=['balanced','wetland','industrial'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function profile(raw={}){const preset=kinds.includes(raw.preset)?raw.preset:'balanced';return {version:1,seed:Number.isSafeInteger(raw.seed)&&raw.seed>=0&&raw.seed<=999999999?raw.seed:74021,preset,wetness:Number.isFinite(raw.wetness)?clamp(raw.wetness,.2,.72):presets[preset].wetness,density:Number.isInteger(raw.density)?clamp(raw.density,1,5):presets[preset].density}}
function create(raw){return {profile:profile(raw),rover:{x:19,y:17},driving:false}}
function noise(x,y,seed){let n=(Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seed,1274126177))|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
function smooth(x,y,seed,scale){let a=x/scale,b=y/scale,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (1-v)*((1-u)*noise(i,j,seed)+u*noise(i+1,j,seed))+v*((1-u)*noise(i,j+1,seed)+u*noise(i+1,j+1,seed))}
const home={id:'aster',name:'Aster Outpost',x:16,y:17,pad:{x:9,y:15},runway:{x:8,y:10,left:2,right:30,top:8.4,bottom:11.6},kind:'outpost'};
const cache=new Map();
function world(region){let p=profile(region.profile),key=JSON.stringify(p);if(cache.has(key))return cache.get(key);
 const sites=[home];for(let [i,[id,name,x,y,kind]] of [['reed','Reedwater Reserve',-33,42,'wetland'],['meridian','Meridian Aerodrome',82,22,'airport'],['lumen','Lumen Works',68,73,'industrial'],['ridge','Silver Ridge Observatory',-29,-24,'research']].entries()){
  x+=Math.floor(noise(i,8,p.seed)*9)-4;y+=Math.floor(noise(i,9,p.seed)*9)-4;
  const buildings=[];for(let j=0;j<p.density;j++)buildings.push({x:x-13+j*6,y:y+9,w:4,h:3,kind:j===0?kind:'habitat',hgt:1+Math.floor(noise(i,j,p.seed)*3)});
  sites.push({id,name,x,y,kind,pad:{x:x-7,y:y+3},runway:{x:x>32?x+9:x-9,y:y-6,left:x-15,right:x+15,top:y-8,bottom:y-4,yaw:x>32?Math.PI:0},buildings});
 }
 const roads=sites.slice(1).flatMap(s=>[{a:{x:16,y:17},b:{x:s.x,y:s.y},width:1.8},{a:{x:s.x,y:s.y},b:s.pad,width:1.6},{a:{x:s.x,y:s.y},b:{x:s.runway.x,y:s.runway.y},width:1.8}]);
 const w={profile:p,sites,roads};if(cache.size>=8)cache.delete(cache.keys().next().value);cache.set(key,w);return w
}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function segment(x,y,a,b){let dx=b.x-a.x,dy=b.y-a.y,t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x-a.x-t*dx,y-a.y-t*dy)}
function runwayAt(w,x,y){return w.sites.find(s=>x>=s.runway.left&&x<=s.runway.right&&y>=s.runway.top&&y<=s.runway.bottom)||null}
function sample(w,x,y){
 if(x<bounds.left||x>bounds.right||y<bounds.top||y>bounds.bottom)return {kind:'edge',height:null};
 // Original outpost and its stairs are handled by the existing game terrain.
 if(x>=.5&&x<=31.5&&y>=.5&&y<=21.5)return {kind:'outpost',height:0};
 const s=w.sites.find(v=>v!==home&&Math.abs(x-v.x)<=17&&Math.abs(y-v.y)<=13);
 if(s&&s.buildings.some(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h))return {kind:'building',height:null};
 if(runwayAt(w,x,y))return {kind:'runway',height:0};
 if(s)return {kind:'settlement',height:0};
 if(w.roads.some(r=>segment(x,y,r.a,r.b)<=r.width))return {kind:'road',height:0};
 const v=.72*smooth(x,y,w.profile.seed,22)+.28*smooth(x,y,w.profile.seed+31,8);
 if(v<w.profile.wetness-.075)return {kind:'water',height:null};
 if(v<w.profile.wetness+.055)return {kind:'marsh',height:0};
 // Smooth elevation with a small slope; flatten near the outpost boundary.
 let fade=clamp(Math.hypot(Math.max(0,.5-x,x-31.5),Math.max(0,.5-y,y-21.5))/10,0,1);
 return {kind:v>.72?'ridge':'grass',height:fade*Math.max(0,v-w.profile.wetness-.055)*4}
}
function ground(s,x,y,legacy){if(x>=.5&&x<=31.5&&y>=.5&&y<=21.5)return legacy(x,y);return sample(world(s.region),x,y).height}
function toggleRover(s){if(!s.region||s.aboard||s.ship.phase!=='landed')return false;const r=s.region;if(r.driving){r.driving=false;r.rover={x:s.person.x,y:s.person.y};s.notice='Rover parked.';return true}if(distance(s.person,r.rover)>2)return false;r.driving=true;s.notice='Rover controls: WASD; exit with E or Park rover.';return true}
function closest(w,p){return w.sites.reduce((a,b)=>distance(a,p)<=distance(b,p)?a:b)}
function clearLanding(w,x,y){const t=sample(w,x,y);return t.height!==null&&['outpost','settlement','runway','road'].includes(t.kind)}
function approach(site,planet,scale,alt){return planet.map((v,i)=>v+(i===0?site.pad.x*scale:i===1?site.pad.y*scale:i===2?alt*scale:0))}
// Modular orbital structures: rings, ribs and bridges have native coordinates.
// Beacons are navigation references, not full geometry colliders.
const structures=[{id:'orbital-spindle',name:'Meridian orbital spindle',p:[-4,1.8,1.8,.5,0,0,0,0],color:'#8de0e5',radius:1.1,axes:[1,2,3],rings:7},{id:'orbital-lattice',name:'Lumen cross-dimensional shipyard',p:[-1,-2,1,2,1,0,0,0],color:'#f0bd80',radius:1.45,axes:[2,4,5],rings:9},{id:'orbital-reef',name:'Reedwater orbital conservatory',p:[-6,-3,2,0,2,1,0,0],color:'#a2dfaa',radius:1.2,axes:[1,3,6],rings:6}].map(spec=>{
 const points=[],edges=[],n=24,[a,b,c]=spec.axes;
 for(let j=0;j<spec.rings;j++)for(let i=0;i<n;i++){let p=spec.p.slice(),t=i*Math.PI*2/n,r=spec.radius*(.72+.28*Math.sin(Math.PI*j/(spec.rings-1)));p[a]+=Math.cos(t)*r;p[b]+=Math.sin(t)*r;p[c]+=(j/(spec.rings-1)-.5)*spec.radius*2;points.push(p);edges.push([j*n+i,j*n+(i+1)%n]);if(j)edges.push([(j-1)*n+i,j*n+i]);if(j&&i%4===0)edges.push([(j-1)*n+i,j*n+(i+1)%n]);}
 return {...spec,points,edges,beacon:{id:spec.id,name:spec.name,p:spec.p.slice(),r:.16,color:spec.color,kind:'landmark'}}
});
function contacts(region,planet,scale,alt){return world(region).sites.map(s=>({id:'airport-'+s.id,name:s.name+' approach',p:approach(s,planet,scale,alt),r:.08,color:'#83d7c3',kind:'approach'})).concat(structures.map(s=>s.beacon))}
const api={structures,contacts,bounds,presets,profile,create,world,sample,ground,runwayAt,toggleRover,closest,clearLanding,approach,distance,noise};
if(typeof module!=='undefined')module.exports=api;else root.Region=api;
})(globalThis);
