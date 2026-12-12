'use strict';
const G=require('../game/core.js');
const home={id:'home',name:'Aster landing pad',facility:'observatory',material:'basalt'};
const anchorage={...G.contacts.find(o=>o.id==='anchorage'),facility:'shipyard',material:'alloy'};
function expedition(state, destinations, archive, seed='74021') {
  const observations=new Map(), truths=new Map(destinations.map(p=>[p.id,p.actual]));
  const publicPorts=destinations.map(({actual,...p})=>p);
  let revision=1, learning=false;
  async function revise(){
    if(learning)return;
    learning=true;
    try{
      let size;
      do{
        size=observations.size;
        const models=await require('./universe.cjs').learn([...observations.values()]);
        for(const p of publicPorts){
          const m=models.find(v=>v.material===p.material);
          if(m){p.support=m.support;p.total=m.total;p.prediction=m.facility;p.facility=observations.get(p.id)?.actual||m.facility;}
        }
        revision++;
      }while(size!==observations.size);
    }catch(e){console.error('Survey model update failed:',e.message);}
    finally{learning=false;}
  }
  let frontierPorts=[];
  const ports=[home,anchorage], active=[], find=id=>ports.find(p=>p.id===id);
  // Survey evidence unlocks pre-generated, seed-stable batches. No per-tick Prolog calls.
  function refresh(){
    const surveyed=[...observations.keys()].filter(id=>publicPorts.some(p=>p.id===id&&p.wonder)).length;
    const batch=Math.min(3,1+Math.floor(surveyed/3));
    active.splice(0,active.length,...publicPorts.filter(p=>!p.wonder||p.wonder.batch<=batch),...frontierPorts);
    ports.splice(2,ports.length-2,...active);
  }
  function confirm(p){
    const actual=truths.get(p.id);
    observations.set(p.id,{material:p.material,actual});
    p.confirmed=true;p.facility=actual;revision++;refresh();
  }
  refresh();
  for(const id of archive.load())if(truths.has(id)&&!observations.has(id))confirm(publicPorts.find(p=>p.id===id));
  if(observations.size)void revise();
  state.destinations=active;
  state.thrustScale=.45;state.steeringScale=.7;state.liftScale=.72;
  let dock='home', approach=null, rotation=null,launching=false,tour=null,flyby=null;
  const Scenic=require('./scenic.js'),W=require('./wonders.js');
  const field=require('./frontier.cjs').frontier(seed,[...G.contacts,...publicPorts],rows=>{frontierPorts=rows;refresh();revision++;});
  function stopFlyby(){flyby=null;state.route=null;state.ship.orbitSpeed=0;}
  function approachPort(target,clients){
    for(const person of clients.values()) board(person);
    state.aboard=true;state.screen='pilot';state.deck={x:13,y:5};
    dock=null;launching=false;approach=target;state.route=null;rotation=null;
  }
  function stopTour(){tour=null;approach=null;launching=false;state.route=null;state.ship.orbitSpeed=0;state.ship.speed=0;}
  function nextTour(clients,now){
    if(!tour)return;
    if(tour.index>=tour.stops.length){tour=null;return;}
    const id=tour.stops[tour.index];
    if(dock===id){if(tour.waitUntil===null)tour.waitUntil=now+12000;
      if(now>=tour.waitUntil){tour.index++;tour.waitUntil=null;nextTour(clients,now);}
      return;
    }
    if(approach!==id)approachPort(id,clients);
  }
  function passenger() {return {x:7,y:5,place:'ship',keys:new Set(),at:0};}
  function board(c) {Object.assign(c.avatar,{place:'ship',x:7,y:5});c.avatar.keys.clear();}
  function act(a,c,isPilot,clients) {
    const v=c.avatar;
    if(a.op==='ashore' && dock && !find(dock)?.frontier && v.place==='ship'){v.place=dock;v.x=2;v.y=5;v.keys.clear();}
    if(a.op==='embark' && v.place===dock) board(c);
    if(a.op==='survey' && v.place===dock && truths.has(dock)){
      const p=find(dock);
      if(!observations.has(dock)){
        archive.save([...observations.keys(),dock]);
        confirm(p);
        void revise();
      }
    }
    if(!isPilot || v.place!=='ship') return;
    if(a.op==='wonderCircuit' && dock && dock===a.target && state.ship.phase==='orbit'){
      const points=W.circuit(find(dock));
      if(points.length){for(const person of clients.values())board(person);flyby={target:dock,points,index:0};dock=null;approach=null;tour=null;rotation=null;state.route=null;state.aboard=true;state.screen='pilot';}
    }
    if(flyby&&['tourStart','approach','releaseDock','route','cancel'].includes(a.op))stopFlyby();
    if(a.op==='tourStart' && !tour){
      const stops=Scenic.stops(ports,state.ship.p);
      if(stops.length){tour={stops,index:0,waitUntil:null};if(dock!==stops[0])approachPort(stops[0],clients);}
    }
    if(a.op==='tourStop' && tour)stopTour();
    if(a.op==='route' && tour && Array.isArray(a.value) && a.value.length===8 && a.value.every(n=>Number.isFinite(n)&&Math.abs(n)<1e7))stopTour();
    if(a.op==='approach' && a.target!==dock && find(a.target)){tour=null;approachPort(a.target,clients);}
    if(a.op==='releaseDock' && dock){
      tour=null;
      for(const person of clients.values()) board(person);
      state.aboard=true;state.screen='pilot';launching=state.ship.phase!=='orbit';dock=null;approach=null;
    }
    if(a.op==='cancel') {if(tour)stopTour();else{launching=false;approach=null;state.route=null;}}
  }
  function step(keys,axis,clients,now) {
    if(state.ship.phase==='orbit')field.update(state.ship.p,now,[dock,approach,flyby?.target,...(tour?.stops||[])]);
    for(const c of clients.values()){
      const v=c.avatar;
      if(now-v.at>500) continue;
      let x=+v.keys.has('d')-+v.keys.has('a'),y=+v.keys.has('s')-+v.keys.has('w');
      const speed=.072/(Math.hypot(x,y)||1);
      v.x=G.clamp(v.x+x*speed,1,13);v.y=G.clamp(v.y+y*speed,1,9);
    }
    if(flyby){
      if(keys.size||rotation&&now-rotation.at<=500)stopFlyby();
      else{
        const p=flyby.points[flyby.index];
        if(G.F.norm(G.F.sub(p,state.ship.p))<1e-5&&!state.route){
          flyby.index++;
          if(flyby.index===flyby.points.length){dock=flyby.target;flyby=null;state.ship.orbitSpeed=0;state.tick++;return;}
        }
        if(!state.route)G.startRoute(state,flyby.points[flyby.index]);
        G.step(state,new Set(),G.DT,axis);return;
      }
    }
    if(tour){if(keys.size||rotation&&now-rotation.at<=500)stopTour();else nextTour(clients,now);}
    if(dock==='home' && (keys.has('q')||keys.has('w'))){
      for(const c of clients.values()) board(c);
      dock=null;
    }
    if(dock && dock!=='home'){state.tick++;return;}
    if(rotation && now-rotation.at<=500 && state.ship.phase==='orbit' && approach){approach=null;state.route=null;}
    if(launching||approach){state.aboard=true;state.screen='pilot';}
    if(launching){
      G.step(state,new Set(['q','w']),G.DT,axis);
      if(state.ship.phase==='orbit')launching=false;
      return;
    }
    if(approach){
      if(state.ship.phase!=='orbit') {
        G.step(state,new Set(['q','w']),G.DT,axis);return;
      }
      const port=find(approach),p=port.id==='home'?G.PLANET:port.p;
      const distance=G.F.norm(G.F.sub(p,state.ship.p));
      if(distance<.09 && state.ship.orbitSpeed<.65){
        state.ship.orbitSpeed=0;state.route=null;
        if(port.id==='home') G.landHome(state);
        else state.ship.p=p.slice();
        dock=port.id;approach=null;state.tick++;return;
      }
      if(!state.route) G.startRoute(state,p);
      G.step(state,new Set(),G.DT,axis);return;
    }
    if(rotation && now-rotation.at<=500 && state.ship.phase==='orbit'){
      const {i,j,sign}=rotation;
      if(rotation.kind==='octonion'){
        const unit=G.F.ou(rotation.axis,sign*.48*G.DT);
        state.ship.frame=state.ship.frame.map(v=>G.F.om(v,unit));
        state.ship.h=state.ship.frame[0].slice();
      }else for(let k=0;k<3;k++) if(k===i||i===-1){
        const extra=i===-1?3+(j-3+k)%5:j;
        G.frameTurn(state.ship.frame,k,extra,sign*.48*G.DT);
      }
      state.route=null;
    }
    G.step(state,keys,G.DT,axis);
    if(state.ship.phase==='landed' && state.ship.alt===0 && !keys.size) dock='home';
  }
  return {ports,get revision(){return revision;},passenger,act,step,clearRotation(){rotation=null;},rotate(raw,at){
    rotation=raw && raw.kind==='octonion' && Number.isInteger(raw.axis) && raw.axis>=1 && raw.axis<=7 && [-1,1].includes(raw.sign)?{kind:'octonion',axis:raw.axis,sign:raw.sign,at}:raw && raw.kind===undefined && [-1,0,1,2].includes(raw.i) && [3,4,5,6,7].includes(raw.j) && [-1,1].includes(raw.sign)?{i:raw.i,j:raw.j,sign:raw.sign,at}:null;
  },status(){return {dock,approach,launching,flyby:flyby?{target:flyby.target,index:flyby.index,total:flyby.points.length}:null,tour:tour?{stops:tour.stops.slice(),index:tour.index,waiting:tour.waitUntil!==null}:null};}};
}
module.exports={expedition};
