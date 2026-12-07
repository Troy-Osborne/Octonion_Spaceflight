(function(root){'use strict';
const F=typeof module!=='undefined'?require('./flight-core.js'):root.Flight;
const G=typeof module!=='undefined'?require('./station-data.js'):root.StationData;
const nodes=G.stations.map(s=>({id:s.id,p:s.p}));const links=G.members.filter(m=>nodes.some(n=>n.id===m[0])&&nodes.some(n=>n.id===m[1]));
const bridge=nodes[0].id,neighbors=id=>[...new Set(links.flatMap(([a,b])=>a===id?[b]:b===id?[a]:[]))];
const reachable=new Set([bridge]);for(let todo=[bridge];todo.length;){for(let n of neighbors(todo.pop()))if(!reachable.has(n)){reachable.add(n);todo.push(n)}}
const exterior=[...reachable].at(-1),DT=1/30,MAX=12;
const neutral=()=>({keys:[],time:-1000});
function create(){let ship=F.fresh();ship.p=[-9,0,0,0,0,0,0,0];return {ship,players:{},pilot:null,tick:0,credits:100,hull:90,work:0,paid:false,course:null};}
function join(s,id,name){if(typeof id!=='string'||!/^p[0-9a-z]+$/.test(id)||s.players[id]||Object.keys(s.players).length>=MAX)return false;s.players[id]={id,name:String(name||'Crew').slice(0,24),station:bridge,axis:2,input:neutral()};if(!s.pilot)s.pilot=id;return true}
function leave(s,id){if(!s.players[id])return;delete s.players[id];if(s.pilot===id){s.pilot=null;s.ship.speed=0;s.course=null;}}
const allowed=new Set('wsbadqezcrfghytvn'.split(''));
function command(s,id,c){let p=s.players[id];if(!p||!c||typeof c!=='object')return false;switch(c.type){case 'input':if(id!==s.pilot||!Array.isArray(c.keys)||c.keys.length>20||!c.keys.every(k=>allowed.has(k)))return false;p.input={keys:[...new Set(c.keys)],time:s.tick};if(c.keys.length)s.course=null;return true;
case 'brake':if(id!==s.pilot)return false;s.course=null;s.ship.speed=0;p.input=neutral();return true;
case 'claim':if(s.pilot||p.station!==bridge)return false;s.pilot=id;return true;
case 'release':if(s.pilot!==id)return false;s.pilot=null;s.ship.speed=0;s.course=null;return true;
case 'axis':if(!Number.isInteger(c.axis)||c.axis<2||c.axis>7)return false;p.axis=c.axis;return true;
case 'move':if(id===s.pilot||!neighbors(p.station).includes(c.station))return false;p.station=c.station;return true;
case 'course':if(id!==s.pilot||!Array.isArray(c.target)||c.target.length!==8||!c.target.every(x=>Number.isFinite(x)&&Math.abs(x)<=100))return false;s.course=c.target.slice();p.input=neutral();return true;
case 'work':if(p.station!==exterior||s.ship.speed>.05||s.course||s.paid||Object.values(s.players).filter(q=>q.station===exterior).length<2)return false;s.work=Math.min(100,s.work+25);if(s.work===100){s.paid=true;s.credits+=20;s.hull=Math.min(100,s.hull+10)}return true;
default:return false}}
function step(s){s.tick++;if(s.pilot){let p=s.players[s.pilot];if(s.course){if(F.courseStep(s.ship,s.course,DT)==='Arrived')s.course=null}else if(s.tick-p.input.time<15)F.advance(s.ship,new Set(p.input.keys),'nav',DT);else F.advance(s.ship,new Set(['b']),'nav',DT)}else s.ship.speed=0;}
function snapshot(s){return {tick:s.tick,ship:{p:s.ship.p.slice(),h:s.ship.h.slice(),speed:s.ship.speed},pilot:s.pilot,players:Object.values(s.players).map(({input,...p})=>({...p})),credits:s.credits,hull:s.hull,work:s.work,paid:s.paid,course:s.course?.slice()||null}}
const api={create,join,leave,command,step,snapshot,nodes,links,neighbors,bridge,exterior,DT,MAX,reachable:[...reachable]};if(typeof module!=='undefined')module.exports=api;else root.Crew=api;
})(globalThis);
