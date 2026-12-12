// Frames are timestamped from simulation ticks. Encoding can take longer than playback.
function FlightCinema(panel,state) {
  const box=document.createElement('details');
  box.className='expTools';
  box.innerHTML=`<summary>Cinematic studio</summary><div>
    <button data-record>Record orbital fly-by</button><button data-save disabled>Save take</button>
    <label>Open take <input type="file" accept=".json" data-file></label>
    <label>Camera <select data-camera><option value="ship">Recorded pilot view</option>
    <option value="tripod">Track ship from a fixed fly-by camera</option></select></label>
    <label>Quality <select data-quality><option value="1">Preview · 960 × 600</option>
    <option value="8">Film · 8 samples</option><option value="64">Archive · 64 samples</option></select></label>
    <button data-render disabled>Render film</button><button data-stop hidden>Cancel render</button>
    <small data-report>Capture up to 10 seconds in orbit. Save the take to render later on your computer.</small></div>`;
  panel.append(box);
  const get=k=>box.querySelector('[data-'+k+']'),report=t=>get('report').textContent=t;
  let take=null, recording=false, rendering=false, canceled=false, view={},ports=[];
  function buttons(){
    get('record').textContent=recording?'Finish take':'Record orbital fly-by';
    get('record').disabled=rendering;
    get('file').disabled=recording||rendering;
    get('save').disabled=get('render').disabled=recording||rendering||!(take?.frames.length>=2);
    get('stop').hidden=!rendering;
  }
  function download(blob,name){
    const a=document.createElement('a'),url=URL.createObjectURL(blob);
    a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  function finish(){recording=false;buttons();report(take.frames.length<2?'Take too short. Record again in orbit.':'Take ready. Save the camera path or render it here.');}
  get('record').onclick=()=>{
    if(recording)return finish();
    if(state().ship.phase!=='orbit')return report('Launch into orbit before recording a fly-by.');
    take={format:'octonion-take-1',ports:structuredClone(ports),frames:[]};recording=true;buttons();report('Recording orbital path…');
  };
  get('save').onclick=()=>download(new Blob([JSON.stringify(take)],{type:'application/json'}),'octonion-flyby.json');
  const vector=v=>Array.isArray(v)&&v.length===8&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<1e7);
  function valid(t){
    return t?.format==='octonion-take-1' && Array.isArray(t.ports)&&t.ports.length<=100 &&
      t.ports.every(p=>vector(p.p)&&typeof p.name==='string'&&(p.kind==='station'||(p.kind==='beacon'&&p.frontier===true&&FractalFrontier.valid(p.fractal)))&&Number.isFinite(p.r)) &&
      Array.isArray(t.frames)&&t.frames.length>=2&&t.frames.length<=640&&
      t.frames.every((f,i)=>Number.isSafeInteger(f.tick)&&(!i||f.tick>t.frames[i-1].tick)&&vector(f.p)&&
        Array.isArray(f.frame)&&f.frame.length===8&&f.frame.every(vector)&&f.view&&typeof f.view==='object')&&
      t.frames.at(-1).tick-t.frames[0].tick<=600;
  }
  get('file').onchange=async e=>{
    try{const f=e.target.files[0];if(!f)return;if(f.size>2e6)throw Error('Take exceeds 2 MB');
      const t=JSON.parse(await f.text());if(!valid(t))throw Error('Unsupported camera path');take=t;buttons();report('Take loaded. Choose a render quality.');
    }catch(err){report(err.message);}
  };
  get('stop').onclick=()=>{canceled=true;};
  // A single WebM cluster covers the bounded ten-second take. Block timestamps
  // are milliseconds relative to the cluster and fit in a signed 16-bit field.
  function webm(frames,w,h,fps){
    const bytes=n=>{const a=[];do{a.unshift(n%256);n=Math.floor(n/256);}while(n);return Uint8Array.from(a);};
    function element(id,...parts){
      const payload=new Blob(parts);let size=payload.size,length=1;
      while(size>=2**(length*7)-1)length++;
      const vint=new Uint8Array(length);
      for(let i=length-1;i>=0;i--){vint[i]=size%256;size=Math.floor(size/256);}
      vint[0]|=1<<(8-length);
      return new Blob([bytes(id),vint,payload]);
    }
    const uint=(id,n)=>element(id,bytes(n));
    const duration=new DataView(new ArrayBuffer(8));duration.setFloat64(0,frames.length*1000/fps);
    const ebml=element(0x1a45dfa3,uint(0x4286,1),uint(0x42f7,1),uint(0x42f2,4),uint(0x42f3,8),
      element(0x4282,'webm'),uint(0x4287,2),uint(0x4285,2));
    const info=element(0x1549a966,uint(0x2ad7b1,1000000),element(0x4d80,'Octonion'),element(0x5741,'Octonion'),element(0x4489,duration.buffer));
    const track=element(0xae,uint(0xd7,1),uint(0x73c5,1),uint(0x83,1),element(0x86,'V_VP8'),
      uint(0x23e383,Math.round(1e9/fps)),element(0xe0,uint(0xb0,w),uint(0xba,h)));
    const blocks=frames.map(({data,time,key})=>{
      const prefix=new DataView(new ArrayBuffer(4));prefix.setUint8(0,0x81);
      prefix.setInt16(1,Math.round(time/1000));prefix.setUint8(3,key?0x80:0);
      return element(0xa3,prefix.buffer,data);
    });
    return new Blob([ebml,element(0x18538067,info,element(0x1654ae6b,track),element(0x1f43b675,uint(0xe7,0),...blocks))],{type:'video/webm'});
  }
  function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  const yieldUI=()=>new Promise(resolve=>setTimeout(resolve,0));
  async function render(){
    if(!window.VideoEncoder)throw Error('Save the take and open it in desktop Chrome or Edge over HTTPS to render.');
    const samples=Number(get('quality').value),w=samples===1?960:1920,h=w*5/8,fps=24,frames=take.frames;
    const tripod=get('camera').value==='tripod',mid=frames[Math.floor(frames.length/2)];
    const F=Game.F;
    const tripodPosition=mid.p.map((x,k)=>x+1.1*mid.frame[1][k]+.35*mid.frame[2][k]-.3*mid.frame[0][k]);
    function trackingCamera(ship){
      const delta=F.sub(ship.p,tripodPosition),basis=[F.unit(delta,mid.frame[0])];
      for(const initial of [...mid.frame.slice(1),mid.frame[0]]){
        if(basis.length===8)break;
        let v=initial;
        for(const b of basis)v=F.sub(v,F.mul(b,F.dot(v,b)));
        if(F.norm(v)>1e-6)basis.push(F.unit(v));
      }
      return {p:tripodPosition,frame:basis};
    }
    const count=Math.max(1,Math.ceil((frames.at(-1).tick-frames[0].tick)*fps/60));
    const config={codec:'vp8',width:w,height:h,bitrate:w*6500,framerate:fps};
    if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('VP8 encoding unavailable. Save the take for another computer.');
    const pieces=[],sampleCanvas=canvas(w,h),final=canvas(w,h);
    const ctx=sampleCanvas.getContext('2d'),out=final.getContext('2d');
    let encodingError,index=0;
    const encoder=new VideoEncoder({error:e=>{encodingError=e;},output:chunk=>{
      const data=new Uint8Array(chunk.byteLength);

      chunk.copyTo(data);pieces.push({data,time:chunk.timestamp,key:chunk.type==='key'});
    }});
    try {
      encoder.configure(config);
      for(let i=0;i<count;i++){
        for(let j=0;j<samples;j++){
          if(canceled)throw Error('Render canceled. Your take is ready to render again.');
          const tick=frames[0].tick+(i+(j+.5)/samples*.5)*60/fps;
          while(index<frames.length-2 && frames[index+1].tick<tick)index++;
          const a=frames[index],b=frames[index+1],t=Game.clamp((tick-a.tick)/(b.tick-a.tick),0,1);
          const mix=(x,y)=>x+(y-x)*t,vec=(v,u)=>v.map((n,k)=>mix(n,u[k]));
          const ship={p:vec(a.p,b.p),frame:a.frame.map((v,k)=>Game.F.unit(vec(v,b.frame[k]),v))};
          const scene={ship:tripod?trackingCamera(ship):ship,tick:Math.round(tick),radar:{},destinations:take.ports};
          const opts={...a.view,quality:'high',detail:true,cinematic:true};
          for(const k of ['yaw','pitch','width','offset','focal'])if(Number.isFinite(a.view[k])&&Number.isFinite(b.view[k]))opts[k]=mix(a.view[k],b.view[k]);
          ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#07111e';ctx.fillRect(0,0,w,h);
          const jitter=samples>1?1:0;
          ctx.setTransform(w/960,0,0,h/600,jitter*((j*.618034)%1-.5),jitter*((j*.414214)%1-.5));
          if(tripod)Object.assign(opts,{yaw:0,pitch:0,offset:0,focal:480,mode:'survey'});
          LivingUI.draw(ctx,scene,opts,Game.objects(scene));
          if(tripod){
            const q=Living.project(ship.p,scene.ship,opts);
            if(q){
              const subject={id:'courier-1',kind:'vessel',frame:ship.frame,r:.11};
              FleetScene.begin(opts);
              const drawn=FleetScene.draw(subject,q,scene.ship,opts);
              FleetScene.end(ctx);
              if(!drawn){ctx.fillStyle='#92d7cd';ctx.beginPath();ctx.arc(q.x,q.y,Math.max(2,q.scale*.07),0,2*Math.PI);ctx.fill();}
            }
          }
          out.globalAlpha=1/(j+1);out.drawImage(sampleCanvas,0,0);
          if(j%4===3)await yieldUI();
        }
        const frame=new VideoFrame(final,{timestamp:Math.round(i*1e6/fps)});
        try{encoder.encode(frame,{keyFrame:i%48===0});}finally{frame.close();}
        if(encoder.encodeQueueSize>3)await encoder.flush();
        if(encodingError)throw encodingError;
        report('Rendering frame '+(i+1)+' / '+count);await yieldUI();
      }
      await encoder.flush();download(webm(pieces,w,h,fps),'octonion-flyby.webm');
      report('Film exported · WebM · 24 fps.');
    }finally{if(encoder.state!=='closed')encoder.close();}
  }
  get('render').onclick=async()=>{rendering=true;canceled=false;buttons();try{await render();}catch(e){report(e.message);}finally{rendering=false;buttons();}};
  return {view(v){view=v||{};},sample(s,catalog){
    ports=catalog.filter(p=>p.sector||p.frontier);
    if(!recording)return;
    const frames=take.frames,elapsed=frames.length?s.tick-frames[0].tick:0;
    if(s.ship.phase!=='orbit'||elapsed>600||elapsed<0)return finish();
    if(frames.at(-1)?.tick!==s.tick)frames.push({tick:s.tick,p:s.ship.p.slice(),frame:s.ship.frame.map(a=>a.slice()),view:{...view}});
    report('Recording · '+(elapsed/60).toFixed(1)+' / 10 s');
  }};
}
