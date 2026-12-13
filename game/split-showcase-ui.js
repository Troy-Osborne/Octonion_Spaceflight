'use strict';
(function(){
const $=id=>document.getElementById(id),canvas=$('screen'),S=globalThis.SplitShowcase,D=globalThis.SplitShowcaseData;
let frames,renderer;try{frames=S.replay(D);renderer=S.makeRenderer(canvas,frames,D);}catch(e){$('status').textContent=e.message;return;}
let t=0,running=false,last=0,raf=0,recorder=null,chunks=[],stream=null;
function show(){renderer.draw(t);$('seek').value=t;$('clock').textContent=t.toFixed(1)+' / 45s';}
function pause(){running=false;cancelAnimationFrame(raf);$('play').textContent='Play preview';}
function tick(now){if(!running)return;t=Math.min(45,t+Math.max(0,(now-last)/1000));last=now;show();if(t>=45){pause();if(recorder?.state==='recording')recorder.stop();return;}raf=requestAnimationFrame(tick);}
function play(){if(running)return;if(t>=45)t=0;running=true;last=performance.now();$('play').textContent='Pause';raf=requestAnimationFrame(tick);}
function save(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function lock(value){for(const id of ['play','restart','seek','record'])$(id).disabled=value;$('stop').disabled=!value;}
$('play').onclick=()=>running?pause():play();$('restart').onclick=()=>{pause();t=0;show();play();};
$('seek').oninput=()=>{pause();t=Number($('seek').value);show();};
$('full').onclick=()=>{const req=canvas.requestFullscreen;if(req)req.call(canvas).catch(e=>$('status').textContent=e.message);};
$('data').onclick=()=>save(new Blob([JSON.stringify(D,null,2)],{type:'application/json'}),'split-showcase-evidence.json');
const supported=typeof MediaRecorder!=='undefined'&&typeof canvas.captureStream==='function';$('record').disabled=!supported;
if(!supported)$('status').textContent='Preview ready; this browser does not support canvas video recording.';
$('record').onclick=()=>{if(recorder)return;try{
 pause();t=0;show();chunks=[];stream=canvas.captureStream(24);
 const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));
 if(!mime)throw Error('WebM encoding unavailable');
 recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:2800000});
 recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
 recorder.onstop=()=>{pause();const blob=new Blob(chunks,{type:recorder.mimeType});stream.getTracks().forEach(x=>x.stop());recorder=null;stream=null;lock(false);if(blob.size)save(blob,'split-quaternion-research-cinema.webm');$('status').textContent=t>=45?'Full preview recorded.':'Partial recording saved.';};
 recorder.onerror=()=>{if(recorder?.state==='recording')recorder.stop();$('status').textContent='Recording encountered an error.';};
 recorder.start(1000);lock(true);$('status').textContent='Recording the actual rendered preview…';play();
 }catch(e){stream?.getTracks().forEach(x=>x.stop());stream=null;recorder=null;lock(false);$('status').textContent=e.message;}};
$('stop').onclick=()=>{if(recorder?.state==='recording')recorder.stop();};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();if(recorder?.state==='recording')recorder.stop();}});
show();
if(location.search.includes('autoplay=1'))play();
})();
