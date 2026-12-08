(function(root){'use strict';const A=root.GeometryAtlas,F=root.Flight,L=root.Living;
const palette=['#67dfed','#a9a0ff','#ffbf76','#85efc9','#e98dcc','#a6dbff','#ffe5a0','#83b8ff','#c2e6c7'];
function renderForm(ctx,form,project,quality,detail=false){const low=quality==='low',high=quality==='high';let max=detail?(high?8000:2400):(low?180:high?1800:500);ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
if(form.mesh){let v=form.worldVertices.map(project),edges=form.mesh.edges,indices=A.edgeIndices(edges,max);const groups=Array.from({length:8},()=>[]);for(let i of indices){let [a,b]=edges[i],p=v[a],q=v[b];if(!p||!q)continue;let d=F.sub(form.mesh.vertices[a],form.mesh.vertices[b]),k=d.reduce((best,x,j)=>Math.abs(x)>Math.abs(d[best])?j:best,0);groups[k].push([p,q])}for(let k=0;k<8;k++){let g=groups[k];if(!g.length)continue;ctx.beginPath();for(let [p,q] of g){ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y)}ctx.strokeStyle=palette[k];ctx.globalAlpha=detail?.22:.13;ctx.lineWidth=detail?.85:.75;ctx.stroke()}for(let q of v){if(!q)continue;ctx.globalAlpha=.75*q.alpha;ctx.fillStyle=form.color;ctx.beginPath();ctx.arc(q.x,q.y,detail?2.2:1.6,0,2*Math.PI);ctx.fill()}}
else for(let [i,c] of form.worldCurves.entries()){if(low&&i%2)continue;let points=c.points.map(project),color=form.id==='geometry-associator'?(c.branch?'#66e9fa':'#ff85c9'):palette[c.group%palette.length];ctx.beginPath();let prev=false;for(let j=0;j<points.length;j+=low?2:1){let p=points[j];if(!p){prev=false;continue}if(prev)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);prev=true}if(!low){ctx.strokeStyle=color;ctx.globalAlpha=.1;ctx.lineWidth=5;ctx.stroke()}ctx.strokeStyle=color;ctx.globalAlpha=detail?.88:.58;ctx.lineWidth=detail?1.5:1.1;ctx.stroke()}
ctx.restore()}
// Project a port's winding across all four coordinate planes. Keep the
// expensive curves local to the observer and sample more densely for film.
function drawPortGardens(ctx,s,opts){
  const ports=(s.destinations||[]).filter(p=>p.axes?.length===8)
    .map(p=>({p,dist:F.norm(F.sub(p.p,s.ship.p))})).filter(o=>o.dist<5)
    .sort((a,b)=>a.dist-b.dist).slice(0,opts.detail?6:2);
  for(const {p} of ports){
    const n=opts.detail?384:opts.quality==='low'?24:56, strands=opts.detail?7:3;
    ctx.save();ctx.strokeStyle=p.color;ctx.lineWidth=opts.detail?.85:1.2;
    for(let band=0;band<strands;band++){
      ctx.beginPath();let previous=false;
      for(let i=0;i<=n;i++){
        const t=i*2*Math.PI/n,point=p.p.slice(),phase=band*2*Math.PI/strands;
        for(let j=0;j<4;j++){
          const theta=t*(j===0?1:j===1?p.winding:p.lobes+j)+phase*j;
          const radius=.27/(1+j*.35);
          point[p.axes[j*2]]+=Math.cos(theta)*radius;
          point[p.axes[j*2+1]]+=Math.sin(theta)*radius;
        }
        const q=L.project(point,s.ship,opts);
        if(q){if(previous)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y);}previous=!!q;
      }
      ctx.globalAlpha=.42;ctx.stroke();
    }
    ctx.restore();
  }
}
function drawWorld(ctx,s,opts){if(opts.geometry==='off')return;if(!opts.geometry||opts.geometry==='all')drawPortGardens(ctx,s,opts);for(let form of A.forms){if(opts.geometry&&opts.geometry!=='all'&&opts.geometry!==form.id)continue;if(F.norm(F.sub(form.p,s.ship.p))>28)continue;renderForm(ctx,form,p=>L.project(p,s.ship,opts),opts.quality||'balanced',opts.detail===true)}}
function create({select,focus}){const $=id=>document.getElementById(id),menu=$('geometryForm'),panel=$('geometryLab'),cv=$('geometryCanvas'),ctx=cv.getContext('2d'),plane=$('geometryPlane'),angle=$('geometryAngle'),auto=$('geometryAuto');let selected=A.forms[0],spin=false,frame=0,last=0;for(let form of A.forms)menu.add(new Option(form.name,form.id));for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)plane.add(new Option(`e${i} ↔ e${j}`,`${i},${j}`));plane.value='0,3';
function draw(){if(panel.hidden)return;let W=cv.width,H=cv.height,base=Array.from({length:8},(_,i)=>L.basis(i)),[i,j]=plane.value.split(',').map(Number),t=+angle.value*Math.PI/180;if($('geometryAlgebra').value==='octo'){const u=F.ou(j,t);base=base.map(v=>F.om(v,u))}else{let a=base[i],b=base[j];base[i]=F.add(F.mul(a,Math.cos(t)),F.mul(b,Math.sin(t)));base[j]=F.add(F.mul(a,-Math.sin(t)),F.mul(b,Math.cos(t)))}let ship={p:selected.p,frame:base},g=ctx.createRadialGradient(W/2,H/2,5,W/2,H/2,W*.65);g.addColorStop(0,'#182a45');g.addColorStop(1,'#050913');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);let mode=$('geometrySlice').checked?'slice':'survey',project=p=>L.project(p,ship,{mode,width:+$('geometryWidth').value,offset:7,focal:620,cx:W/2,cy:H/2,yaw:.35,pitch:.24});renderForm(ctx,selected,project,$('geometryDetail').checked?'high':'balanced',true);$('associatorControl').hidden=selected.id!=='geometry-associator';if(selected.id==='geometry-associator'){let j=+$('productPhase').value,a=selected.worldCurves[0].points[j],b=selected.worldCurves[1].points[j],u=project(a),v=project(b);if(u&&v){ctx.strokeStyle='#fff4ce';ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(u.x,u.y);ctx.lineTo(v.x,v.y);ctx.stroke();ctx.setLineDash([])}for(let [q,c,name] of [[u,'#ff85c9','(ab)c'],[v,'#66e9fa','a(bc)']])if(q){ctx.fillStyle=c;ctx.beginPath();ctx.arc(q.x,q.y,6,0,Math.PI*2);ctx.fill();ctx.font='bold 14px system-ui';ctx.fillText(name,q.x+9,q.y-8)}$('productDistance').textContent='Native separation: '+F.norm(F.sub(a,b)).toFixed(3)+' u';}ctx.fillStyle='#d9eef5';ctx.font='13px system-ui';ctx.textAlign='left';ctx.fillText(selected.name,16,22);ctx.fillStyle='#8ab6ca';ctx.fillText(`${selected.d}D form · embedded in R8 · ${angle.value}°`,16,H-13);$('geometryRead').textContent=selected.summary;}
function changed(){selected=A.forms.find(x=>x.id===menu.value)||A.forms[0];draw()};menu.onchange=changed;for(let id of ['geometryPlane','geometryAngle','geometrySlice','geometryWidth','geometryDetail','geometryAlgebra','productPhase'])$(id).oninput=draw;$('geometryAlgebra').onchange=()=>{const oct=$('geometryAlgebra').value==='octo';plane.replaceChildren();for(let i=0;i<(oct?1:8);i++)for(let j=i+1;j<8;j++)plane.add(new Option(oct?`Right multiply by exp(e${j} θ)`:`e${i} ↔ e${j}`,`${i},${j}`));plane.value='0,3';draw()};$('geometryOpen').onclick=()=>{panel.hidden=false;draw()};$('geometryClose').onclick=()=>{panel.hidden=true;spin=false;auto.textContent='Auto rotate'};auto.onclick=()=>{spin=!spin;auto.textContent=spin?'Pause rotation':'Auto rotate';if(spin){last=performance.now();requestAnimationFrame(loop)}};function loop(now){if(!spin||panel.hidden)return;if(now-last>90){angle.value=(+angle.value+2)%360;draw();last=now}requestAnimationFrame(loop)}$('geometryMark').onclick=()=>select(selected.id);$('geometryFocus').onclick=()=>focus(selected.id);$('geometryAll').onclick=()=>focus('all');$('geometryOff').onclick=()=>focus('off');return {isOpen:()=>!panel.hidden,close:()=>{panel.hidden=true;spin=false;auto.textContent='Auto rotate'},draw}}
root.GeometryUI={drawWorld,renderForm,create};})(globalThis);
