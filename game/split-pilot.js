/* Native split-quaternion course planning. No coordinate-plane steering. */
(function(root){'use strict';
const H=typeof module!=='undefined'?require('./hypercomplex.js'):root.Hypercomplex;
const Q=v=>v[0]*v[0]+v[1]*v[1]-v[2]*v[2]-v[3]*v[3];
const {norm,add,sub,scale,dot}=H;
function plan(delta,margin=.7){
 if(!Array.isArray(delta)||delta.length!==4||!delta.every(Number.isFinite)||!Number.isFinite(margin)||margin<=0||margin>=1)throw Error('Invalid split course');
 const p=Math.hypot(delta[0],delta[1]),n=Math.hypot(delta[2],delta[3]);
 if(n<=p*margin)return [delta.slice()];
 const u=p>1e-10?[-delta[1]/p,delta[0]/p]:[1,0],k=n/(2*margin);
 const a=[delta[0]/2+k*u[0],delta[1]/2+k*u[1],delta[2]/2,delta[3]/2];
 return [a,sub(delta,a)];
}
function createPilot({margin=.7,arrival=.10,model=null,predict=null}={}){
 if(!Number.isFinite(arrival)||arrival<=0||arrival>=.18)throw Error('Invalid arrival radius');
 let waypoint=null,goal=null,legs=[],index=0,replans=0;
 const turns=['turn-1+','turn-1-','turn-2+','turn-2-','turn-3+','turn-3-'];
 const turn=(h,a)=>model&&predict?predict(model,h,a):H.turn('split-quaternion',h,Number(a[5]),a.endsWith('+')?1:-1,'native');
 function orient(h,u){
   let beam=[{h,score:dot(h,u),first:null}],best=beam[0];
   for(let depth=0;depth<4;depth++){
     const expanded=[];
     for(const node of beam)for(const a of turns){
       const v=turn(node.h,a),score=dot(v,u),r={h:v,score,first:node.first||a};expanded.push(r);
       if(score>best.score+1e-9)best=r;
     }
     expanded.sort((a,b)=>b.score-a.score);beam=expanded.slice(0,6);
   }
   return best;
 }
 function replan(o){
   let p=o.position.slice();
   legs=plan(sub(o.target,p),margin).map(v=>(p=add(p,v)).slice());
   waypoint=legs[0];index=0;goal=o.target.slice();replans++;
 }
 function action(o){
   if(o.geometry!=='split-quaternion'||o.steering!=='native')throw Error('Split native pilot only');
   if(!goal||norm(sub(goal,o.target))>1e-8)replan(o);
   if(o.distance<=.18)return 'brake';
   if(o.speed<=.2&&norm(sub(waypoint,o.position))<=arrival){
     if(++index<legs.length)waypoint=legs[index];else replan(o);
   }
   let delta=sub(waypoint,o.position),d=norm(delta);
   if(d<1e-9)return 'brake';
   if(o.speed<=.01&&Math.hypot(delta[2],delta[3])>Math.hypot(delta[0],delta[1])*.95){
     replan(o);delta=sub(waypoint,o.position);d=norm(delta);
   }
   const u=scale(delta,1/d),alignment=dot(o.heading,u),stopping=o.speed*o.speed/6+.2*o.speed;
   if(o.speed>0&&d<arrival+stopping)return 'brake';
   const next=orient(o.heading,u);
   if(next.first&&next.score-alignment>.001)return o.speed>.01?'brake':next.first;
   if(alignment<.7)return o.speed>0?'brake':'coast';
   return o.speed<2.8?'thrust':'coast';
 }
 return {action,status:()=>({waypoint:waypoint&&waypoint.slice(),legs:legs.map(v=>v.slice()),index,replans})};
}
const api={Q,plan,createPilot};
if(typeof module!=='undefined')module.exports=api;else root.SplitPilot=api;
})(globalThis);
