function ExpeditionDeck({state,enqueue,clear,held,taps,panel}) {
  const scene=document.getElementById('scene');
  const overlay=document.createElement('div');
  overlay.className='crewOverlay';
  overlay.hidden=true;
  overlay.innerHTML=`<canvas class="deckMap" width="720" height="450" aria-label="Crew floor plan" hidden></canvas>
    <div class="deckTop"><button data-view></button><button data-gangway hidden></button><span class="deckPlace"></span></div>
    <div class="controls"><div class="stick" aria-label="Movement pad"><span aria-hidden="true">▴</span><i></i><span aria-hidden="true">▾</span></div>
    <div class="verbs"><button data-key="q">Climb</button><button data-key="z">Descend</button>
    <button data-key="b">Brake</button><button data-rotate="-1">Tilt −</button><button data-rotate="1">Tilt +</button></div></div>`;
  scene.append(overlay);
  const menu=document.createElement('details');
  menu.className='expTools';
  menu.innerHTML=`<summary>Navigation &amp; rotation</summary><div>
    <label>Destination <select data-ports></select></label><button data-route>Approach &amp; dock</button>
    <button data-launch>Depart with crew</button><button data-circuit hidden>Fly around this wonder</button><button data-cancel>Cancel approach</button><button data-transfer></button>
    <label>Rotate <select data-plane><option value="octonion">Octonion multiplication</option><option value="-1">Whole 3D frame</option><option value="0">Forward axis</option><option value="1">Side axis</option><option value="2">Up axis</option></select></label>
    <label>Towards <select data-axis></select></label>
    <button data-survey hidden>Survey this port</button><small data-hint></small><output data-orientation></output></div>`;
  panel.append(menu);
  const $=sel=>overlay.querySelector(sel)||menu.querySelector(sel);
  const stick=$('.stick'),knob=stick.firstElementChild,canvas=$('.deckMap'),ctx=canvas.getContext('2d');
  const axis=$('[data-axis]'), ports=$('[data-ports]'), transfer=$('[data-transfer]');
  function axes(){const old=axis.value;axis.replaceChildren();for(let j=$('[data-plane]').value==='octonion'?1:3;j<=7;j++)axis.add(new Option('e'+j,j));if([...axis.options].some(o=>o.value===old))axis.value=old;}
  $('[data-plane]').onchange=()=>{neutral();axes();if(current)paint();};axes();
  let suppressed=false,revision=0,catalog=[],current,walk=true,wasPilot,rot=0,stickId=null,spinId=null;
  function neutral(){clear();rot=0;spinId=null;stickId=null;knob.style.transform='';}
  function switchView(value){walk=value;neutral();if(current)paint();}
  $('[data-view]').onclick=()=>switchView(!walk);
  $('[data-route]').onclick=()=>enqueue('approach',{target:ports.value});
  $('[data-cancel]').onclick=()=>enqueue('cancel');
  transfer.onclick=()=>{if(current){const aboard=current.avatar.place==='ship';enqueue(aboard?'ashore':'embark');switchView(true);}};
  $('[data-survey]').onclick=()=>enqueue('survey');
  $('[data-gangway]').onclick=()=>transfer.click();
  $('[data-launch]').onclick=()=>enqueue('releaseDock');
  $('[data-circuit]').onclick=()=>{if(current?.dock)enqueue('wonderCircuit',{target:current.dock});};
  const stickKeys=new Set();
  function move(e){
    if(stickId!==e.pointerId)return;
    const b=stick.getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/(b.width/2),y=(e.clientY-b.top-b.height/2)/(b.height/2);
    const n=Math.max(1,Math.hypot(x,y));
    knob.style.transform='translate('+x/n*26+'px,'+y/n*26+'px)';
    for(const k of stickKeys) held.delete(k);
    stickKeys.clear();
    for(const [key,on] of [['a',x<-.25],['d',x>.25],['w',y<-.25],['s',y>.25]])if(on){held.set(key,key);stickKeys.add(key);taps.add(key);}
  }
  stick.onpointerdown=e=>{if(stickId!==null)return;e.preventDefault();stickId=e.pointerId;stick.setPointerCapture(e.pointerId);move(e);};
  stick.onpointermove=move;
  stick.onlostpointercapture=e=>{if(stickId!==e.pointerId)return;stickId=null;for(const k of stickKeys)held.delete(k);stickKeys.clear();knob.style.transform='';};
  for(const b of overlay.querySelectorAll('[data-key],[data-rotate]')){
    b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);
      if(b.dataset.key){held.set(e.pointerId,b.dataset.key);taps.add(b.dataset.key);}
      else {spinId=e.pointerId;rot=Number(b.dataset.rotate);}
    };
    b.onlostpointercapture=e=>{held.delete(e.pointerId);if(spinId===e.pointerId){spinId=null;rot=0;}};
  }
  window.addEventListener('blur',neutral);document.addEventListener('visibilitychange',neutral);
  function drawDeck(r,port){
    ctx.fillStyle='#091721';ctx.fillRect(0,0,720,450);
    ctx.save();ctx.translate(36,35);
    ctx.fillStyle=({ice:'#25404b',reef:'#1e443e',rock:'#443933',glass:'#32334b'})[port?.material]||'#183340';ctx.strokeStyle='#39606a';ctx.lineWidth=2;
    ctx.fillRect(10,8,635,370);ctx.strokeRect(10,8,635,370);
    for(let x=24;x<640;x+=24){ctx.beginPath();ctx.moveTo(x,8);ctx.lineTo(x,378);ctx.strokeStyle='#20404c';ctx.stroke();}
    const rooms=port?[['Airlock',70,180],['Survey hall',300,108],[port.facility,515,212]]:[['Airlock',70,180],['Observatory',300,108],['Bridge',515,212]];
    let near='';
    for(const [name,x,y] of rooms){ctx.fillStyle='#234653';ctx.fillRect(x-49,y-30,105,60);ctx.fillStyle='#a7ddd4';ctx.font='15px system-ui';ctx.textAlign='center';ctx.fillText(name,x+3,y+5);
      if(Math.hypot(r.avatar.x*46-x,r.avatar.y*39-y)<64)near=name;}
    for(const v of r.people){const me=v.label===r.label;ctx.beginPath();ctx.arc(v.x*46,v.y*39,me?9:7,0,Math.PI*2);ctx.fillStyle=me?'#ffe299':'#83deda';ctx.fill();ctx.font='13px system-ui';ctx.fillText(me?'You':v.label,v.x*46,v.y*39-14);}
    ctx.restore();
    return near;
  }
  function paint(){
    const r=current,ship=r.avatar.place==='ship',port=catalog.find(o=>o.id===r.avatar.place);
    const dock=catalog.find(o=>o.id===r.dock),approach=catalog.find(o=>o.id===r.approach);
    const personal=walk||!ship;
    overlay.hidden=suppressed;canvas.hidden=!personal;$('.verbs').hidden=personal||!r.pilot;
    $('.controls').hidden=!personal&&!r.pilot;
    $('[data-view]').textContent=personal?'Flight view':'Walk deck';$('[data-view]').disabled=!ship;
    const near=personal?drawDeck(r,port):'';
    $('.deckPlace').textContent=port?port.name+(near?' · '+near:''):r.launching?'Departing Aster':approach?'Approaching '+approach.name:dock?'Docked · '+dock.name:r.flyby?'Wonder circuit · '+(r.flyby.index+1)+'/'+r.flyby.total:personal?'Courier · '+(near||'crew deck'):'Free flight';
    $('[data-launch]').disabled=!dock||!ship||!r.pilot;
    $('[data-circuit]').hidden=!dock?.wonder||!r.pilot||!ship;
    $('[data-cancel]').textContent=r.flyby?'Cancel circuit':'Cancel approach';
    $('[data-gangway]').hidden=!dock||!!dock.frontier;
    $('[data-gangway]').textContent=ship?'Go ashore':'Board ship';
    const read=$('[data-orientation]');
    read.hidden=!r.pilot||r.world.ship.phase!=='orbit';
    if(!read.hidden&&menu.open){
      const j=+axis.value,i=+$('[data-plane]').value,frame=r.world.ship.frame;
      if($('[data-plane]').value==='octonion')read.textContent='Right multiplication by cos θ + e'+j+' sin θ · Shift+1–7; add Alt to reverse.';
      else
      read.textContent=(i<0?[0,1,2]:[i]).map(k=>{
        const target=i<0?3+(j-3+k)%5:j;
        return ['Forward','Side','Up'][k]+' → e'+target+' '+Math.round(100*frame[k][target])+'%';
      }).join('   ·   ');
    }
    transfer.textContent=ship?'Disembark':'Embark';transfer.disabled=!dock||!!dock.frontier;
    $('[data-route]').disabled=!r.pilot||!ship||ports.value===r.dock;
    $('[data-cancel]').disabled=!r.pilot||(!approach&&!r.launching&&!r.flyby);
    $('[data-survey]').hidden=!port?.sector;
    $('[data-survey]').disabled=!!port?.confirmed;
    $('[data-hint]').textContent=port?.total?`${port.steward} is ${port.event}. ${port.confirmed?'Survey confirmed '+port.facility+'. ':''}Across ${port.material} ports, ${port.support}/${port.total} reports support ${port.prediction||port.facility}.`:
      personal?'Drag the pad or use WASD to walk. Open Navigation to go ashore.':'Shift + 1–7 rotates the octonion frame; add Alt or Ctrl to reverse. Or select Octonion multiplication and hold Tilt.';
  }
  ports.onchange=()=>{if(current)paint();};
  return {update(r){
    if(r.ports){const chosen=ports.value;revision=r.revision;catalog=r.ports;state().destinations=catalog.filter(o=>o.sector||o.frontier);ports.replaceChildren(...catalog.map(o=>new Option(o.name,o.id)));ports.value=catalog.some(o=>o.id===chosen)?chosen:'anchorage';}
    if(wasPilot!==r.pilot){walk=!r.pilot;neutral();wasPilot=r.pilot;}
    current=r;paint();
  },deckVisible:()=>!!current&&!overlay.hidden&&!canvas.hidden,
    suppress(flag){if(flag!==suppressed){suppressed=flag;if(current)paint();if(flag)neutral();}},
    disconnect(){current=null;neutral();overlay.hidden=true;},ports:()=>catalog,
    input:()=>({catalog:!catalog.length,revision,walk:walk||current?.avatar.place!=='ship',rotation:rot?($('[data-plane]').value==='octonion'?{kind:'octonion',axis:+axis.value,sign:rot}:{i:+$('[data-plane]').value,j:+axis.value,sign:rot}):null})};
}
