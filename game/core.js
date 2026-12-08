(function(root){'use strict';
const F=typeof module!=='undefined'?require('./flight-core.js'):root.Flight;
const L=typeof module!=='undefined'?require('./living.js'):root.Living;
const A=typeof module!=='undefined'?require('./geometry.js'):root.GeometryAtlas;
const R=typeof module!=='undefined'?require('./region.js'):root.Region;
const {add,sub,mul,dot,norm,unit,rotate}=F, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), axis=(i,sign=1)=>Array.from({length:8},(_,j)=>i===j?sign:0);
const PLANET=[-9,0,0,0,0,0,0,0], SCALE=.05, CEILING=32, DT=1/60;
const field={w:32,h:22}, pad={x:9,y:15}, runway={x:8,y:10};
const rooms=[{x:1,y:1,w:10,h:5,name:'Observatory',z:2},{x:22,y:3,w:8,h:5,name:'Market',z:0},{x:22,y:15,w:8,h:5,name:'Workshop',z:0}];
const stations=[{id:'hatch',x:2,y:5,name:'Airlock'},{id:'pilot',x:13,y:5,name:'Pilot seat'},{id:'port',x:8,y:2,name:'Port window'},{id:'starboard',x:8,y:8,name:'Starboard window'},{id:'scanner',x:11,y:2,name:'Long-range scanner'}];
const contacts=[{id:'home',name:'Aster • homeworld',p:PLANET.slice(),r:.8,color:'#84cbb3',kind:'planet'},{id:'anchorage',name:'Aster Anchorage',p:[-5,1,1,0,0,0,0,0],r:.28,color:'#a4e6e8',kind:'station'}, {id:'port-beacon',name:'Port survey beacon',p:[-8.55,-3,1.9,0,0,0,0,0],r:.24,color:'#e9ba7f',kind:'beacon'}, {id:'ana',name:'Ana relay',p:[-8.55,.75,1.6,4,0,0,0,0],r:.28,color:'#86aaff',kind:'relay'},{id:'kata',name:'Kata relay',p:[-8.55,.75,1.6,-4,0,0,0,0],r:.28,color:'#ee9f91',kind:'relay'},...F.sites.slice(0,7).map((s,i)=>({id:'site'+i,name:s.name,p:s.center.slice(),r:.65,color:s.color,kind:'landmark',d:s.d}))];
function terrain(x,y){if(x<.5||x>31.5||y<.5||y>21.5)return null;if(x>=1&&x<=11&&y>=1&&y<=6)return 2;if(x>=4&&x<=7&&y>6&&y<10)return (10-y)/2; if(x>=1&&x<=11&&y>6&&y<7)return null;return 0}
function walkable(a,b){const za=terrain(a.x,a.y),zb=terrain(b.x,b.y);return zb!==null&&za!==null&&Math.abs(zb-za)<=.15}
function create(){return {person:{x:16,y:17,z:0},aboard:false,deck:{x:2,y:5},ship:{x:pad.x,y:pad.y,alt:0,yaw:0,speed:0,phase:'landed',type:'vtol',p:add(PLANET,[pad.x*SCALE,pad.y*SCALE,0,0,0,0,0,0]),frame:Array.from({length:8},(_,i)=>axis(i)),h:axis(0),orbitSpeed:0},turnMode:'plane',screen:'walk',log:{},radar:{},known:{home:true,anchorage:true},selected:null,route:null,notice:'Walk to the landing pad. Press E to board.',tick:0}}
const dist2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), near=(a,b,r=1.4)=>dist2(a,b)<=r;
function syncSurface(s){s.ship.p=add(PLANET,[s.ship.x*SCALE,s.ship.y*SCALE,s.ship.alt*SCALE,0,0,0,0,0]);s.ship.frame=Array.from({length:8},(_,i)=>axis(i));s.ship.frame[0]=[Math.cos(s.ship.yaw),Math.sin(s.ship.yaw),0,0,0,0,0,0];s.ship.frame[1]=[-Math.sin(s.ship.yaw),Math.cos(s.ship.yaw),0,0,0,0,0,0];s.ship.h=s.ship.frame[0].slice()}
function board(s){if(s.region?.driving||s.aboard||s.ship.phase!=='landed'||!near(s.person,s.ship,1.8))return false;s.aboard=true;s.deck={x:2,y:5};s.screen='walk';s.notice='Aboard. Walk to the pilot seat, a window or the scanner.';return true}
function exit(s){if(!s.aboard||s.ship.phase!=='landed'||!near(s.deck,stations[0]))return false;s.aboard=false;s.person={x:s.ship.x,y:s.ship.y,z:surfaceHeight(s,s.ship.x,s.ship.y)||0};s.screen='walk';return true}
function interact(s){if(!s.aboard){if(s.region?.driving)return R.toggleRover(s);if(board(s))return true;return s.region?R.toggleRover(s):false}let st=stations.find(t=>near(s.deck,t));if(!st)return false;if(st.id==='hatch')return exit(s);s.screen=st.id;s.notice=st.id==='pilot'?'Pilot controls active.':st.id==='scanner'?'Choose a sensor direction and select a contact.':'Optical raycast; hidden dimensions are not visible.';return true}
function leaveScreen(s){s.screen='walk';s.notice='Walking inside the ship.'}
function chooseCraft(s,type){if(s.aboard||s.region?.driving||s.ship.phase!=='landed'||!['vtol','runway'].includes(type))return false;
 if(s.region){const site=R.closest(R.world(s.region),s.ship);if(R.distance(site,s.person)>18||R.distance(site,s.ship)>18)return false;const loc=type==='vtol'?site.pad:site.runway;s.ship.type=type;s.ship.x=loc.x;s.ship.y=loc.y;s.ship.speed=0;s.ship.yaw=type==='runway'?(loc.yaw||0):0;syncSurface(s);return true}
 s.ship.type=type;s.ship.x=type==='vtol'?pad.x:runway.x;s.ship.y=type==='vtol'?pad.y:runway.y;s.ship.speed=0;s.ship.yaw=0;syncSurface(s);return true}
function surfaceHeight(s,x,y){return s.region?R.ground(s,x,y,terrain):terrain(x,y)}
function surfaceWalk(s,a,b){const za=surfaceHeight(s,a.x,a.y),zb=surfaceHeight(s,b.x,b.y);return za!==null&&zb!==null&&Math.abs(zb-za)<=(s.region?.driving?.25:.15)}
function movement(s,k,dt){const p=s.aboard?s.deck:s.person;let x=+k.has('d')-+k.has('a'),y=+k.has('s')-+k.has('w'),n=Math.hypot(x,y)||1;let speed=!s.aboard&&s.region?.driving?15:4.8;let nx=p.x+x/n*speed*dt,ny=p.y+y/n*speed*dt;if(s.aboard){p.x=clamp(nx,1.1,13.8);p.y=clamp(ny,1.1,8.9)}else{if(surfaceWalk(s,p,{x:nx,y:p.y})){p.x=nx;p.z=surfaceHeight(s,p.x,p.y)}if(surfaceWalk(s,p,{x:p.x,y:ny})){p.y=ny;p.z=surfaceHeight(s,p.x,p.y)}if(s.region?.driving)s.region.rover={x:p.x,y:p.y}}}
function frameTurn(frame,i,j,t){let a=frame[i],b=frame[j],c=Math.cos(t),d=Math.sin(t);frame[i]=add(mul(a,c),mul(b,d));frame[j]=add(mul(a,-d),mul(b,c))}
function aimFrame(ship,desired,step){let a=ship.frame[0],b=unit(desired),d=clamp(dot(a,b),-1,1),angle=Math.acos(d);if(angle<1e-8)return true;let t=Math.min(angle,step),v=sub(b,mul(a,d));if(norm(v)<1e-8)v=ship.frame[1];else v=unit(v);const c=Math.cos(t),sn=Math.sin(t);ship.frame=ship.frame.map(w=>{let x=dot(w,a),y=dot(w,v);return add(w,add(mul(a,(c-1)*x-sn*y),mul(v,sn*x+(c-1)*y)))});ship.h=ship.frame[0].slice();return t>=angle-1e-8}
function regionalFlight(s,k,dt){
 const sh=s.ship,w=R.world(s.region),b=R.bounds;
 sh.yaw+=(+k.has('d')-+k.has('a'))*1.2*(s.steeringScale??1)*dt;
 sh.speed=clamp(sh.speed+(+k.has('w')-+k.has('s'))*5*(s.thrustScale??1)*dt,0,12);
 if(k.has('b'))sh.speed=Math.max(0,sh.speed-10*dt);
 const rw=R.runwayAt(w,sh.x,sh.y),aligned=Math.abs(Math.sin(sh.yaw))<.35;
 let lift=sh.type==='vtol'?(+k.has('q')-+k.has('z'))*7*(s.liftScale??1):(sh.speed>=7?(k.has('z')?-3:4.5):-3);
 if(sh.type==='runway'&&sh.alt===0&&(!rw||!aligned))lift=0;
 let nextAlt=clamp(sh.alt+lift*dt,0,CEILING),x=sh.x+Math.cos(sh.yaw)*sh.speed*dt,y=sh.y+Math.sin(sh.yaw)*sh.speed*dt;
 if(x<b.left||x>b.right||y<b.top||y>b.bottom){sh.speed=0;x=sh.x;y=sh.y}
 const ground=surfaceHeight(s,x,y);
 if(nextAlt<2.5&&(ground===null||ground>nextAlt+.1)){sh.speed=0;x=sh.x;y=sh.y;if(sh.alt>0)nextAlt=Math.max(sh.alt,2.5)}
 if(nextAlt===0&&sh.alt>0){const ok=sh.type==='runway'?R.runwayAt(w,x,y)&&aligned: R.clearLanding(w,x,y)&&surfaceHeight(s,x,y)===0;if(!ok){nextAlt=1.2;s.notice='Landing requires clear ground or an aligned runway.'}else sh.speed=0}
 sh.x=x;sh.y=y;sh.alt=nextAlt;sh.phase=sh.alt>0?'airborne':sh.speed>.1?'taxi':'landed';
 if(sh.alt>=CEILING){sh.phase='orbit';sh.orbitSpeed=0;s.notice='Orbit reached. Regional approach beacons are available on the chart.'}
 syncSurface(s);
}
function landRegion(s,id){if(!s.region||!s.aboard||s.ship.phase!=='orbit'||s.ship.orbitSpeed>.08||s.route)return false;
 const site=R.world(s.region).sites.find(v=>v.id===id);if(!site||norm(sub(s.ship.p,R.approach(site,PLANET,SCALE,CEILING)))>.35)return false;
 const sh=s.ship,loc=sh.type==='runway'?site.runway:site.pad;sh.x=loc.x;sh.y=loc.y;sh.alt=0;sh.speed=0;sh.yaw=sh.type==='runway'?(loc.yaw||0):0;sh.phase='landed';syncSurface(s);s.notice='Assisted approach complete: '+site.name;return true
}
function enableRegion(s,raw){if(s.aboard||s.ship.phase!=='landed'||s.region?.driving||!near(s.person,{x:16,y:17},12)||!near(s.ship,pad,8))return false;if(s.region)for(const o of R.contacts(s.region,PLANET,SCALE,CEILING)){delete s.known[o.id];delete s.log[o.id];delete s.radar[o.id];if(s.selected===o.id)s.selected=null}
 s.region=R.create(raw);for(const o of R.contacts(s.region,PLANET,SCALE,CEILING)){s.known[o.id]=true;s.log[o.id]={id:o.id,name:o.name,p:o.p.slice(),kind:o.kind}}return true}
function surfaceStep(s,k,dt){if(s.region)return regionalFlight(s,k,dt);let sh=s.ship;sh.yaw+=(+k.has('d')-+k.has('a'))*1.2*(s.steeringScale??1)*dt;let throttle=+k.has('w')-+k.has('s');sh.speed=clamp(sh.speed+throttle*(s.thrustScale??1)*5*dt,0,12);if(k.has('b'))sh.speed=Math.max(0,sh.speed-10*dt);let v=+k.has('q')-+k.has('z');let lift=sh.type==='vtol'?v*7*(s.liftScale??1):(sh.speed>=7? (k.has('z')?-3:4.5): -3);if(sh.type==='runway'&&sh.alt===0&&!(sh.y>=8.4&&sh.y<=11.6&&sh.x>=2&&sh.x<=30))lift=0;let oldAlt=sh.alt;sh.alt=clamp(sh.alt+lift*dt,0,CEILING);let x=sh.x+Math.cos(sh.yaw)*sh.speed*dt,y=sh.y+Math.sin(sh.yaw)*sh.speed*dt;if(sh.alt<2.1&&(x<1||x>31||y<1||y>21||(terrain(clamp(x,1,31),clamp(y,1,21))||0)>sh.alt+.1)){sh.speed=0}else{sh.x=clamp(x,-80,80);sh.y=clamp(y,-80,80)}if(sh.alt===0&&oldAlt>0){sh.speed=0;sh.x=clamp(sh.x,1,31);sh.y=clamp(sh.y,1,21);if(terrain(sh.x,sh.y)!==0){sh.x=pad.x;sh.y=pad.y;s.notice='Assisted landing on clear pad.'}}sh.phase=sh.alt>0?'airborne':sh.speed>.1?'taxi':'landed';if(sh.alt>=CEILING){sh.phase='orbit';sh.orbitSpeed=0;s.notice='Orbit reached. Use the scanner and chart to explore.'}syncSurface(s)}
function startRoute(s,p,alignOnly=false){if(!s.aboard||s.ship.phase!=='orbit'||!Array.isArray(p)||p.length!==8||!p.every(Number.isFinite))return false;s.route={p:p.slice(),alignOnly};return true}
function orbitStep(s,k,dt,hidden=3){let sh=s.ship;if(k.size)s.route=null;if(s.route){let delta=sub(s.route.p,sh.p),distance=norm(delta);if(distance<1e-6){sh.orbitSpeed=0;s.route=null;return}let aligned=aimFrame(sh,delta,.8*dt);if(s.route.alignOnly){if(aligned){s.route=null;s.notice='Aligned with contact.'}return}if(!aligned){sh.orbitSpeed=Math.max(0,sh.orbitSpeed-2*dt);return}sh.orbitSpeed=Math.min(3,Math.sqrt(4*distance),sh.orbitSpeed+2*dt);let travel=Math.min(distance,sh.orbitSpeed*dt);sh.p=add(sh.p,mul(sh.frame[0],travel));if(distance-travel<1e-6){sh.p=s.route.p.slice();sh.orbitSpeed=0;s.route=null;s.notice='Arrived at charted coordinate.'}return}frameTurn(sh.frame,0,1,(+k.has('d')-+k.has('a'))*.8*(s.steeringScale??1)*dt);frameTurn(sh.frame,0,2,(+k.has('q')-+k.has('z'))*.8*(s.steeringScale??1)*dt);let turn=(+k.has('e')-+k.has('r'))*.8*(s.steeringScale??1)*dt;if(s.turnMode==='octonion'&&turn){sh.frame=sh.frame.map(v=>F.om(v,F.ou(hidden,turn)))}else frameTurn(sh.frame,0,hidden,turn);sh.h=sh.frame[0].slice();sh.orbitSpeed=clamp(sh.orbitSpeed+(+k.has('w')-+k.has('s'))*(s.thrustScale??1)*1.6*dt,0,3);if(k.has('b'))sh.orbitSpeed=Math.max(0,sh.orbitSpeed-4*dt);sh.p=add(sh.p,mul(sh.h,sh.orbitSpeed*dt))}
function landHome(s){if(!s.aboard||s.ship.phase!=='orbit'||norm(sub(s.ship.p,PLANET))>2.8||s.ship.orbitSpeed>.08)return false;let sh=s.ship;sh.x=pad.x;sh.y=pad.y;sh.alt=0;sh.speed=0;sh.phase='landed';s.route=null;syncSurface(s);s.notice='Landed at Aster pad (assisted approach).';return true}
function step(s,k,dt=DT,hidden=3){s.tick++;if(s.screen==='walk')movement(s,k,dt);if(s.aboard&&s.ship.phase==='orbit')orbitStep(s,s.screen==='pilot'?k:new Set(),dt,hidden);else if(s.aboard&&s.screen==='pilot')surfaceStep(s,k,dt);else if(s.aboard&&['airborne','taxi'].includes(s.ship.phase))surfaceStep(s,new Set(),dt)}
// A ray is a line in the full ambient space, not a screen-space overlap.
function rayHit(origin,direction,objects,maxRange=80){let d=unit(direction),best=null;for(let o of objects){let v=sub(o.p,origin),b=dot(v,d),c=dot(v,v)-o.r*o.r,disc=b*b-c;if(disc<0)continue;let t=b-Math.sqrt(disc);if(t<.001)t=b+Math.sqrt(disc);if(t<.001||t>maxRange)continue;if(!best||t<best.t)best={object:o,t,point:add(origin,mul(d,t)),normal:unit(sub(add(origin,mul(d,t)),o.p))}}return best}
function sensorFrame(sh,preset){let f=sh.frame;let i=preset.axis,sign=preset.sign||1;let d=mul(f[i],sign),u=f[i===0?1:0],v=f[i===2?1:2];if(i===1)u=f[0];let a=preset.angle||0,c=Math.cos(a),sn=Math.sin(a);return {d:add(mul(d,c),mul(u,sn)),u:add(mul(u,c),mul(d,-sn)),v}}
function rayDirection(frame,x,y,zoom){return unit(add(frame.d,add(mul(frame.u,x/zoom),mul(frame.v,y/zoom))))}
function objects(s){return contacts.concat(L.traffic(s.tick),A.contacts,s.destinations||[],s.region?R.contacts(s.region,PLANET,SCALE,CEILING):[])}
function select(s,o){if(!o||!objects(s).some(c=>c.id===o.id))return false;s.selected=o.id;s.log[o.id]={id:o.id,name:o.name,p:o.p.slice(),kind:o.kind};return true}
function chart(s){if(!s.selected||!s.log[s.selected])return false;s.known[s.selected]=true;return true}
function selected(s){return s.log[s.selected]||null}
const api={R,enableRegion,landRegion,surfaceHeight,F,PLANET,SCALE,CEILING,DT,field,pad,runway,rooms,stations,contacts,objects,terrain,walkable,create,board,exit,interact,leaveScreen,chooseCraft,step,startRoute,landHome,rayHit,sensorFrame,rayDirection,select,chart,selected,frameTurn,aimFrame,syncSurface,near,axis,clamp};if(typeof module!=='undefined')module.exports=api;else root.Game=api;
})(globalThis);
