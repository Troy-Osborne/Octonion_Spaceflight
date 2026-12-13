/* Cinematic rendering of a recorded native split-quaternion action sequence. */
(function(root){'use strict';
const H=typeof module!=='undefined'?require('./hypercomplex.js'):root.Hypercomplex;
const P=typeof module!=='undefined'?require('./split-pilot.js'):root.SplitPilot;
const DURATION=45,START=9,END=36;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
function replay(data){
 if(!data||data.schema!=='octo.split.showcase/1'||!Array.isArray(data.actions)||data.actions.length>512)throw Error('Invalid recorded flight');
 const e=H.create({geometry:'split-quaternion',seed:data.seed,limit:data.limit}),frames=[e.observe()];
 for(const action of data.actions){const o=e.step(action);if(P.Q(o.heading)<=0)throw Error('Unexpected heading cone');frames.push(o);}
 const last=frames[frames.length-1];
 if(!last.success||last.step!==data.expected.steps||Math.abs(last.distance-data.expected.distance)>1e-8||P.Q(last.target)>=0)throw Error('Recorded flight did not replay');
 return frames;
}
function timeline(frames,t){
 t=clamp(t,0,DURATION);
 const k=clamp((t-START)/(END-START),0,1)*(frames.length-1),i=Math.floor(k),j=Math.min(i+1,frames.length-1),f=k-i,a=frames[i],b=frames[j];
 return {time:t,scene:t<START?'geometry':t<END?'flight':'arrival',index:i,fraction:f,position:a.position.map((v,k)=>lerp(v,b.position[k],f)),heading:H.unit(a.heading.map((v,k)=>lerp(v,b.heading[k],f)))||a.heading.slice(),distance:lerp(a.distance,b.distance,f),speed:lerp(a.speed,b.speed,f),target:a.target.slice(),success:t>=END&&frames[frames.length-1].success};
}
// Orthogonal 4D rotations followed by a bounded 3D perspective projection.
function rotate(v,i,j,a){const c=Math.cos(a),s=Math.sin(a),x=v[i],y=v[j];v[i]=c*x-s*y;v[j]=s*x+c*y;}
function projector(t,center,zoom=1){
 return p=>{const v=H.sub(p,center);rotate(v,0,3,.52*Math.sin(t*.21));rotate(v,1,3,.4+t*.045);rotate(v,0,2,.63+t*.075);rotate(v,1,2,.22*Math.cos(t*.17));const depth=12+v[2],f=zoom*330/Math.max(3,depth);return [480+v[0]*f,268-v[1]*f,clamp(1/(1+Math.abs(v[3])*.22),.18,1),depth];};
}
function nullMesh(radius=3.4,nu=48,nv=24){
 const pts=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=2*Math.PI*i/nu,b=2*Math.PI*j/nv;pts.push([radius*Math.cos(a),radius*Math.sin(a),radius*Math.cos(b),radius*Math.sin(b)]);}
 return {pts,nu,nv};
}
function makeRenderer(canvas,frames,data){
 const ctx=canvas.getContext('2d'),mesh=nullMesh(),target=frames[0].target,stars=[];
 let seed=987654321;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<200;i++)stars.push([rnd()*960,rnd()*540,rnd()*.85+.15,rnd()]);
 const path=frames.map(o=>o.position),plan=P.plan(target),waypoint=plan.length>1?plan[0]:target;
 function line(a,b,color,width=1,alpha=1){ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.globalAlpha=1;}
 function label(x,y,s,size=12,color='#d5eff8',weight=400){ctx.globalAlpha=1;ctx.fillStyle=color;ctx.font=weight+' '+size+'px system-ui,sans-serif';ctx.fillText(s,x,y);}
 function marker(p,color){ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(p[0],p[1],8,0,Math.PI*2);ctx.stroke();line([p[0]-12,p[1]],[p[0]+12,p[1]],color,.8);line([p[0],p[1]-12],[p[0],p[1]+12],color,.8);}
 function draw(t){
  const a=timeline(frames,t),intro=a.scene==='geometry',arrival=a.scene==='arrival';
  ctx.setTransform(canvas.width/960,0,0,canvas.height/540,0,0);
  const bg=ctx.createRadialGradient(480,260,20,480,260,600);bg.addColorStop(0,'#102b43');bg.addColorStop(.5,'#0a1528');bg.addColorStop(1,'#03050c');ctx.fillStyle=bg;ctx.fillRect(0,0,960,540);
  for(const [x,y,r,p] of stars){ctx.globalAlpha=.25+.35*Math.sin(p*6+t*.4)**2;ctx.fillStyle='#a5c8ed';ctx.fillRect(x,y,r,r);}ctx.globalAlpha=1;
  const center=intro?[0,0,0,0]:H.scale(target,.38),pr=projector(t,center,intro?1.85:1.65);
  const vertices=mesh.pts.map(p=>pr(p));
  // The fixed-radius Q=0 section is a torus; all points satisfy Q=0.
  for(let i=0;i<mesh.nu;i++)for(let j=0;j<mesh.nv;j++){
   const k=i*mesh.nv+j,v=vertices[k],color=j<mesh.nv/2?'#4de5db':'#a58bff';
   if(j%3===0)line(v,vertices[((i+1)%mesh.nu)*mesh.nv+j],color,.75,(intro?.38:.15)*v[2]);
   if(i%4===0)line(v,vertices[i*mesh.nv+(j+1)%mesh.nv],color,.8,(intro?.48:.19)*v[2]);
  }
  if(!intro){
   const start=pr(path[0]),end=pr(target),wp=pr(waypoint);
   ctx.setLineDash([5,6]);line(start,end,'#ea826d',1.5,.7);line(start,wp,'#7bafc4',1,.55);line(wp,end,'#7bafc4',1,.55);ctx.setLineDash([]);
   for(let i=1;i<path.length;i++)line(pr(path[i-1]),pr(path[i]),'#51758f',1,.30);
   for(let i=1;i<=a.index;i++){const q=pr(path[i-1]),r=pr(path[i]);line(q,r,'#5df5d0',3,.22);line(q,r,'#d4fff1',1.5,.9);}
   const ship=pr(a.position),h=pr(H.add(a.position,H.scale(a.heading,.85)));
   line(pr(path[a.index]),ship,'#d4fff1',1.5);marker(end,'#f6cb77');marker(wp,'#70adc6');
   label(end[0]+13,end[1]-8,'TARGET',11,'#f6cb77',700);label(wp[0]+12,wp[1]+15,'WAYPOINT',10,'#9fbed5');
   const glow=ctx.createRadialGradient(ship[0],ship[1],1,ship[0],ship[1],25);glow.addColorStop(0,'#c6fff8');glow.addColorStop(.25,'#56e9d4aa');glow.addColorStop(1,'#56e9d400');ctx.fillStyle=glow;ctx.fillRect(ship[0]-25,ship[1]-25,50,50);
   line(ship,h,'#f5ffff',2);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ship[0],ship[1],4,0,Math.PI*2);ctx.fill();
  }
  const shade=ctx.createLinearGradient(0,0,0,130);shade.addColorStop(0,'#030711ed');shade.addColorStop(1,'#03071100');ctx.fillStyle=shade;ctx.fillRect(0,0,960,135);
  label(32,35,'OCTONION SPACEFLIGHT  /  RESEARCH CINEMA',12,'#7dc4d5',700);
  label(32,76,intro?'THE NULL RIBBON':arrival?'ARRIVAL BEYOND THE CONE':'THE INDIRECT COURSE',30,'#edf8ff',700);
  label(32,101,intro?'Split quaternion · Q = x₀² + x₁² − x₂² − x₃²':arrival?'Native boost-and-rotation flight · target acquired':'Recorded native flight · measured actuator model',14,'#b8d3e5');
  ctx.fillStyle='#030711dc';ctx.fillRect(0,427,960,113);
  if(intro){label(32,458,'A rotating projection of Q = 0',17,'#77e7db',700);label(32,482,'Equal positive and negative plane radii form this four-dimensional null section.',13);label(32,505,'Next: the pilot reaches a target with negative Q using positive-Q headings only.',13);}
  else {
   label(32,453,'RANGE  '+a.distance.toFixed(3),16,'#e3f8fd',700);
   label(283,453,'SPEED  '+a.speed.toFixed(2),16,'#e3f8fd',700);
   label(523,453,'HEADING Q  '+P.Q(a.heading).toFixed(3),16,'#77e7db',700);
   label(32,480,'Target displacement Q: '+P.Q(target).toFixed(3)+'  ·  '+(a.index)+' / '+(frames.length-1)+' simulation actions',13,'#afc9db');
   label(32,505,arrival?'12 / 12 successful trials · prior controller 3 / 12 · 42 calibration measurements':'Green: actual trajectory   /   Amber: target   /   Dashed red: unavailable direct heading',13,arrival?'#77e7db':'#afc9db',arrival?700:400);
  }
  ctx.fillStyle='#294052';ctx.fillRect(32,525,896,3);ctx.fillStyle='#59d9c3';ctx.fillRect(32,525,896*t/DURATION,3);
 }
 return {draw};
}
const api={DURATION,START,END,replay,timeline,nullMesh,projector,makeRenderer};
if(typeof module!=='undefined')module.exports=api;else root.SplitShowcase=api;
})(globalThis);
