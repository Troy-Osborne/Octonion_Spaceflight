'use strict';
(function(){
const H=globalThis.Hypercomplex,$=id=>document.getElementById(id),canvas=$('scene'),ctx=canvas.getContext('2d');
let env,trace=[],timer=null,shapes=new Map(),configuration;
const option=(v,t=v)=>new Option(t,v);
$('mode').replaceChildren(...H.ids.map(id=>option(id,H.describe(id).label)));
$('mode').value='octonion';
function pause(){if(timer!==null)clearInterval(timer);timer=null;}
function reset(){
  pause();try{
    configuration={geometry:$('mode').value,seed:Number($('seed').value),steering:$('steer').value,task:$('task').value,limit:2048};
    env=H.create(configuration);trace=[];shapes.clear();
    const d=env.describe();
    for(const [id,i] of [['x',0],['y',1],['z',2]]){$(id).replaceChildren(...Array.from({length:d.dimension},(_,i)=>option(i,'e'+i)));$(id).value=i;}
    $('action').replaceChildren(...d.actions.map(a=>option(a)));$('action').value='coast';
    $('turns').replaceChildren(...d.actions.filter(a=>a.startsWith('turn-')).map(a=>{const b=document.createElement('button');b.textContent=a;b.onclick=()=>act(a);return b;}));
    draw();
  }catch(e){$('status').textContent=e.message;}
}
function act(a){
  if(!env||env.observe().done){pause();return;}
  $('action').value=a;try{const o=env.step(a);trace.push({action:a,observation:o});draw();if(o.done)pause();}
  catch(e){pause();$('status').textContent=e.message;}
}
function draw(){
  const o=env.observe(),d=env.describe(),world=env.world(),axes=['x','y','z'].map(id=>Number($(id).value)),range=Number($('range').value);
  ctx.fillStyle='#050c15';ctx.fillRect(0,0,960,540);
  if(new Set(axes).size!==3){$('status').textContent='Choose three distinct projection axes';return;}
  const project=p=>{const v=H.sub(p,o.position),hidden=Math.hypot(...v.filter((_,i)=>!axes.includes(i)));if($('slice').checked&&hidden>2.5)return null;return [480+v[axes[0]]*440/range,270-v[axes[1]]*240/range,Math.max(.12,1/(1+hidden*.2+Math.abs(v[axes[2]])*.08))];};
  ctx.strokeStyle='#233b50';ctx.beginPath();ctx.moveTo(0,270);ctx.lineTo(960,270);ctx.moveTo(480,0);ctx.lineTo(480,540);ctx.stroke();
  const seen=new Set();
  for(const f of world.contacts){seen.add(f.id);const q=project(f.p);if(!q||q[0]<-100||q[0]>1060||q[1]<-100||q[1]>640)continue;
    if(!shapes.has(f.id))shapes.set(f.id,H.shape(o.geometry,f));
    ctx.globalAlpha=q[2];ctx.fillStyle=f.family==='relay'?'#ffce88':'#80c6e9';ctx.fillRect(q[0]-3,q[1]-3,6,6);
    for(const p of shapes.get(f.id)){const v=project(p);if(!v)continue;ctx.globalAlpha=v[2];ctx.fillStyle=f.family==='annihilation-lattice'?'#e6a5fd':f.family==='null-cone-ribbons'?'#f6b07d':'#7af3ce';ctx.fillRect(v[0],v[1],2.5,2.5);}
    ctx.globalAlpha=q[2];ctx.font='11px system-ui';ctx.fillStyle='#afcde2';ctx.fillText(f.family,q[0]+8,q[1]-8);
  }
  for(const key of shapes.keys())if(!seen.has(key))shapes.delete(key);
  ctx.globalAlpha=1;const t=project(o.target);if(t){ctx.strokeStyle='#ffd278';ctx.strokeRect(t[0]-8,t[1]-8,16,16);ctx.fillStyle='#ffd278';ctx.fillText('Mission target',t[0]+10,t[1]);}
  const arrow=[480+o.heading[axes[0]]*45,270-o.heading[axes[1]]*45];ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(480,270);ctx.lineTo(...arrow);ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(477,267,6,6);
  $('status').textContent=d.label+' · '+d.dimension+'D · '+o.step+'/'+d.limit+' · '+(o.done?(o.success?'Target reached':'Episode ended'):'Distance '+o.distance.toFixed(2))+' · speed '+o.speed.toFixed(2);
  $('readout').textContent=d.metric+' | '+d.steering+'\nCell: '+world.cell.join(', ')+' | Local phenomena: '+world.contacts.length+'\nPosition: '+o.position.map(x=>x.toFixed(2)).join('  ')+'\nHeading: '+o.heading.map(x=>x.toFixed(2)).join('  ')+'\nTarget delta: '+o.delta.map(x=>x.toFixed(2)).join('  ')+'\nQuadratic form: '+o.quadratic.toFixed(4);
}
$('reset').onclick=reset;$('pause').onclick=pause;$('run').onclick=()=>{pause();if(env&&!env.observe().done)timer=setInterval(()=>act($('action').value),200);};
for(const b of document.querySelectorAll('[data-action]'))b.onclick=()=>act(b.dataset.action);
for(const id of ['x','y','z','range','slice'])$(id).onchange=()=>env&&draw();
$('trace').onclick=()=>{if(!env)return;const blob=new Blob([JSON.stringify({schema:'octo.geometry.trace/1',configuration,trace})],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='geometry-episode.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
window.addEventListener('keydown',e=>{if(e.repeat||/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target?.tagName||''))return;const key=e.key.toLowerCase();let a=({w:'thrust',b:'brake',' ':'coast'})[key];if(/^Digit[1-9]$/.test(e.code))a='turn-'+e.code.slice(-1)+(e.shiftKey?'-':'+');if(a&&env?.describe().actions.includes(a)){e.preventDefault();act(a);}});
reset();
})();
