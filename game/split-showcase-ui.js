'use strict';
(function(){
const $=id=>document.getElementById(id),canvas=$('screen'),S=globalThis.SplitShowcase,D=globalThis.SplitShowcaseData;
const boot=globalThis.PreviewBoot;
let frames,renderer;try{
 if(!globalThis.Hypercomplex||!globalThis.SplitPilot||!S||!D)throw Error('Required preview module missing. Use the complete self-contained HTML.');
 boot.stage('Modules','Loaded');
 frames=S.replay(D);boot.stage('Native trajectory','Verified '+frames.length+' states; arrival error '+frames.at(-1).distance.toFixed(6));
 const context=canvas.getContext('2d');if(!context)throw Error('Canvas 2D context unavailable');
 renderer=S.makeRenderer(canvas,frames,D);boot.stage('Canvas','2D context available');
}catch(e){boot.fail(e);$('status').textContent=e.message;return;}
let t=0,running=false,last=0,raf=0,recorder=null,chunks=[],stream=null;
function show(){renderer.draw(t);$('seek').value=t;$('clock').textContent=t.toFixed(1)+' / 45s';boot.frame(t);}
function pause(state='paused'){running=false;cancelAnimationFrame(raf);$('play').textContent='Play preview';boot.state(state);}
function tick(now){if(!running)return;try{if(boot.snapshot().state==='stalled'){pause('stalled');if(recorder?.state==='recording')recorder.stop();return;}t=Math.min(45,t+Math.min(.25,Math.max(0,(now-last)/1000)));last=now;show();if(t>=45){pause('complete');if(recorder?.state==='recording')recorder.stop();return;}raf=requestAnimationFrame(tick);}catch(e){pause();boot.fail(e);if(recorder?.state==='recording')recorder.stop();}}
function play(){if(boot.snapshot().state==='error')return;if(running&&boot.snapshot().state!=='stalled')return;cancelAnimationFrame(raf);boot.retry();if(t>=45)t=0;running=true;last=performance.now();boot.state('playing');$('play').textContent='Pause';raf=requestAnimationFrame(tick);}
function save(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function lock(value){for(const id of ['play','restart','seek','record'])$(id).disabled=value||boot.snapshot().state==='error'||(id==='record'&&!supported);$('stop').disabled=!value;}
$('play').onclick=()=>running&&boot.snapshot().state!=='stalled'?pause():play();$('restart').onclick=()=>{pause();t=0;show();play();};
$('seek').oninput=()=>{pause();t=Number($('seek').value);show();};
$('full').onclick=()=>{const req=canvas.requestFullscreen;if(req)req.call(canvas).catch(e=>$('status').textContent=e.message);};
$('data').onclick=()=>save(new Blob([JSON.stringify(D,null,2)],{type:'application/json'}),'split-showcase-evidence.json');
const mime=typeof MediaRecorder!=='undefined'&&typeof MediaRecorder.isTypeSupported==='function'?['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(x=>MediaRecorder.isTypeSupported(x)):null;
const supported=!!mime&&typeof canvas.captureStream==='function';$('record').disabled=!supported;boot.stage('WebM recording',supported?mime:'Unavailable; playback is still supported');
if(!supported)$('status').textContent='Preview ready; this browser does not support canvas video recording.';
$('record').onclick=()=>{if(recorder)return;try{
 pause();t=0;show();chunks=[];stream=canvas.captureStream(24);
 if(!supported)throw Error('WebM encoding unavailable');
 recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:2800000});
 recorder.ondataavailable=e=>{if(e.data.size){chunks.push(e.data);boot.recording('capturing · '+chunks.reduce((n,c)=>n+c.size,0)+' bytes');}};
 recorder.onstop=()=>{if(boot.snapshot().state!=='error'&&boot.snapshot().state!=='stalled'&&boot.snapshot().state!=='hidden')pause(t>=45?'complete':'paused');const blob=new Blob(chunks,{type:recorder.mimeType});stream.getTracks().forEach(x=>x.stop());recorder=null;stream=null;lock(false);if(blob.size)save(blob,'split-quaternion-research-cinema.webm');boot.recording(blob.size?(t>=45?'complete':'partial')+' · '+blob.size+' bytes':'failed · zero bytes');$('status').textContent=blob.size?(t>=45?'Full recording produced; download requested.':'Partial recording produced; download requested.'):'Recording returned no video data.';};
 recorder.onerror=()=>{boot.recording('encoder error');if(recorder?.state==='recording')recorder.stop();$('status').textContent='Recording encountered an error.';};
 recorder.start(1000);boot.recording('waiting for first encoded chunk');lock(true);$('status').textContent='Recording the actual rendered preview…';play();
 }catch(e){stream?.getTracks().forEach(x=>x.stop());stream=null;recorder=null;lock(false);boot.recording('failed: '+e.message);$('status').textContent=e.message;}};
$('stop').onclick=()=>{if(recorder?.state==='recording')recorder.stop();};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause('hidden');if(recorder?.state==='recording')recorder.stop();}});
try{show();const pixel=canvas.getContext('2d').getImageData(480,270,1,1).data;if(pixel[3]===0)throw Error('First rendered frame is transparent');boot.stage('First frame','Canvas draw and pixel read passed');boot.state('ready');lock(false);$('full').disabled=false;$('data').disabled=false;$('status').textContent=supported?'Ready — press Play preview.':'Ready — video encoding unavailable, playback works.';if(new URLSearchParams(location.search).get('autoplay')==='1')play();}catch(e){boot.fail(e);}
})();
