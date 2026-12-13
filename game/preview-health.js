/* Independent startup and playback watchdog. No network or credentials. */
(function(root){'use strict';
const VERSION='preview-health/1';
function monitor(now=()=>performance.now()){
 const s={schema:'octo.preview.diagnostics/1',version:VERSION,state:'loading',stage:'Starting browser scripts',checks:{},frames:0,time:0,recording:'idle',lastFrame:null,error:null};
 let last=now(),started=last;
 function stage(name,detail){s.stage=name;s.checks[name]=detail;}
 function frame(t){if(!Number.isFinite(t)||t<0||t>45)throw Error('Invalid playback time');s.frames++;s.time=t;last=now();s.lastFrame=last;}
 function state(name){if(s.state==='error')return;s.state=name;if(name==='playing')last=now();}
 function fail(message){s.state='error';s.error=String(message).slice(0,400);}
 function check(visible=true){
  if(!visible||s.state==='error')return;
  if(s.state==='loading'&&now()-started>10000)fail('Startup did not finish within 10 seconds. Reopen a complete extracted copy or use the self-contained preview.');
  if(s.state==='playing'&&now()-last>3000){s.state='stalled';s.error='No rendered frame in 3 seconds. Press Play to retry or reload.';}
 }
 function snapshot(){return {...s,checks:{...s.checks},secondsSinceFrame:s.lastFrame===null?null:Math.max(0,(now()-s.lastFrame)/1000)};}
 return {stage,frame,state,fail,check,snapshot,recording:v=>{s.recording=v;},retry:()=>{s.error=null;if(s.state!=='error')s.state='paused';}};
}
const api={VERSION,monitor};
if(typeof module!=='undefined')module.exports=api;else root.PreviewHealth=api;
if(typeof document==='undefined')return;
const m=monitor(),$=id=>document.getElementById(id);let drawn=-1,lastState='',lastRefresh=-Infinity;
function update(force=false){
 const s=m.snapshot(),n=performance.now();
 if(!force&&s.state===lastState&&n-lastRefresh<500)return;
 lastRefresh=n;lastState=s.state;
 const summary=$('health-summary'),report=$('health-report');
 if(summary){summary.dataset.state=s.state;summary.textContent=({
  loading:'Checking preview…',ready:'READY — startup and first frame verified',playing:'PLAYING — rendered frames advancing',paused:'PAUSED — preview ready',hidden:'PAUSED — tab hidden',complete:'COMPLETE — 45-second preview finished',stalled:'STALLED — playback needs attention',error:'FAILED — see diagnostic details'
 })[s.state]||s.state;}
 if(report)report.textContent=JSON.stringify({...s,secondsSinceFrame:s.secondsSinceFrame===null?null:+s.secondsSinceFrame.toFixed(2)},null,2);
}
function fail(e){m.fail(e instanceof Error?e.message:String(e));update(true);for(const id of ['play','restart','seek','record','stop']){const el=$(id);if(el)el.disabled=true;}}
root.PreviewBoot={stage:(a,b)=>{m.stage(a,b);update(true);},frame:t=>{m.frame(t);update();},state:v=>{m.state(v);update(true);},recording:v=>{m.recording(v);update(true);},fail,retry:()=>{m.retry();update(true);},snapshot:m.snapshot};
window.addEventListener('error',e=>{if(e.target&&e.target.tagName==='SCRIPT')fail('Script could not load: '+String(e.target.getAttribute('src')||'inline script').split(/[?#]/)[0].split('/').pop());else if(e.message)fail(e.message);},true);
window.addEventListener('unhandledrejection',e=>fail(e.reason?.message||'Unhandled playback error'));
$('health-copy').onclick=async()=>{const v=JSON.stringify(m.snapshot(),null,2);try{await navigator.clipboard.writeText(v);$('health-copy').textContent='Copied diagnostics';}catch{const input=$('health-manual');input.hidden=false;input.value=v;input.focus();input.select();}};
$('health-reload').onclick=()=>location.reload();
setInterval(()=>{m.check(!document.hidden);update();},500);
update(true);
})(globalThis);
