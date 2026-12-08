// Loaded only by the dedicated server. All participants render their own instruments.
window.DedicatedFlight = function connectFlight(state, changed) {
  const panel = document.createElement('section');
  panel.className = 'card';
  panel.innerHTML = `<strong>Shared flight</strong> <span role="status"></span>
    <button id="resumeFlight" hidden>Rejoin flight</button>
    <div id="captainTools" hidden><button id="inviteCrew">Copy crew link</button>
    <select aria-label="Pilot seat" id="pilotSeat"></select><button id="giveHelm">Assign pilot</button></div>
    <div id="touchHelm" hidden aria-label="Flight controls"></div>`;
  document.querySelector('header').after(panel);
  const status = panel.querySelector('[role=status]'), pad = panel.querySelector('#touchHelm');
  const key = location.hash.slice(1) || sessionStorage.getItem('flightKey');
  if (location.hash) {
    if (key !== sessionStorage.getItem('flightKey')) sessionStorage.removeItem('flightSession');
    sessionStorage.setItem('flightKey',key);
    history.replaceState(null,'',location.pathname);
  }
  let session = sessionStorage.getItem('flightSession'), seq = Date.now(), pilot = false;
  let invite, seatSignature='', latestKeys=[], axis=3, actions=[], pending=false;
  let lastSample=0;
  const held=new Map(), taps=new Set();
  const enqueue = (op, extra={}) => {if(actions.length<16) actions.push({op,...extra});};
  const command = (op, extra) => {if(pilot) enqueue(op, extra);};
  async function post(path,data) {
    const res=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json',
      ...(session?{Authorization:session}:{})},body:JSON.stringify(data),signal:AbortSignal.timeout(6000)});
    const result=await res.json();
    if (!res.ok) throw Object.assign(Error(result.error),{status:res.status});
    return result;
  }
  function clear() {held.clear(); taps.clear(); latestKeys=[];}
  window.addEventListener('blur',clear);
  document.addEventListener('visibilitychange',clear);
  for (const [key,label] of Object.entries({w:'Forward',s:'Back',a:'Left',d:'Right',q:'Climb',z:'Descend',e:'Hidden +',r:'Hidden −',b:'Brake',interact:'Interact'})) {
    const button=document.createElement('button');
    button.textContent=label;
    button.style.touchAction='none';
    button.onpointerdown=e=>{
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      if(key==='interact') command('interact');
      else {held.set(e.pointerId,key); taps.add(key);}
    };
    button.onlostpointercapture=button.onpointerup=button.onpointercancel=e=>held.delete(e.pointerId);
    pad.append(button);
  }
  const seat=panel.querySelector('#pilotSeat');
  panel.querySelector('#giveHelm').onclick=()=>enqueue('seat',{target:seat.value});
  panel.querySelector('#inviteCrew').onclick=async()=>{
    const link=location.origin+'/#'+invite;
    try {await navigator.clipboard.writeText(link); status.textContent='Crew link copied';}
    catch {prompt('Copy this crew link',link);}
  };
  function apply(r) {
    const s=state(), selected=s.selected;
    for (const record of Object.values(r.world.radar)) {
      if (s.radar[record.id]?.lastTick!==record.lastTick) {
        s.log[record.id]={id:record.id,p:record.p,name:record.name,kind:record.kind};
      }
    }
    Object.assign(s,r.world);
    s.selected=selected;
    if (pilot!==r.pilot) clear();
    pilot=r.pilot;
    pad.hidden=!pilot;
    panel.querySelector('#captainTools').hidden=!r.invite;
    invite=r.invite;
    if (r.seats && JSON.stringify(r.seats)!==seatSignature) {
      seatSignature=JSON.stringify(r.seats);
      seat.replaceChildren(...r.seats.map(v=>new Option(v.host?'Captain':'Crew '+v.label,v.label,false,v.active)));
    }
    status.textContent=pilot?'Pilot · connected':'Crew '+r.label+' · open Digital viewports to report contacts';
    changed();
  }
  async function poll() {
    if (pending) return;
    if (!key) {status.textContent='Open the private flight link from your captain.';return;}
    pending=true;
    let delay=90;
    try {
      if (!session) {
        ({id:session}=await post('/join',{key}));
        sessionStorage.setItem('flightSession',session);
      }
      const keys=document.hidden||performance.now()-lastSample>350?[]:[...new Set([...latestKeys,...held.values(),...taps])];
      taps.clear();
      apply(await post('/flight',{seq:++seq,keys,axis,actions:actions.splice(0)}));
    } catch(e) {
      clear(); pilot=false; actions=[]; pad.hidden=true;
      if(e.status===401) {
        session=null;
        sessionStorage.removeItem('flightSession');
        // A second captain tab may have intentionally taken the helm.
        // Never reclaim an expired seat automatically.
        const resume=panel.querySelector('#resumeFlight');
        resume.hidden=false;
        resume.onclick=()=>{resume.hidden=true;poll();};
        delay=null;
      }
      status.textContent='Flight disconnected · '+e.message;
      delay=1500;
    } finally {pending=false;if(delay!==null)setTimeout(poll,delay);}
  }
  // Existing cockpit actions operate on the shared ship through the server.
  for(const op of ['board','interact','leaveScreen','chooseCraft','landHome'])
    Game[op]=(_s,value)=>{command(op,{value});return pilot;};
  Game.startRoute=(_s,value,align)=>{command('route',{value,align});return pilot;};
  const observed=Observatory.markObserved, mark=Observatory.mark, unmark=Observatory.unmark;
  Observatory.markObserved=(s,id,profile,source)=>{
    if(!observed(s,id,profile,source)) return false;
    enqueue('observed',{id,profile});return true;
  };
  Observatory.mark=(s,id,source)=>{command('mark',{id});return mark(s,id,source);};
  Observatory.unmark=(s,id)=>{command('unmark',{id});return pilot && unmark(s,id);};
  document.getElementById('reset').hidden=true;
  setTimeout(poll,0);
  return {command, sample(keys,hidden,suppressed) {
    latestKeys=suppressed?[]:[...keys];
    if(suppressed){held.clear();taps.clear();}
    axis=hidden;lastSample=performance.now();
  }};
};
