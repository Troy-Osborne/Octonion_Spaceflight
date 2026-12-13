// Loaded only by the dedicated server. All participants render their own instruments.
window.DedicatedFlight = function connectFlight(state, changed) {
  const panel = document.createElement('section');
  panel.className = 'card';
  panel.innerHTML = `<strong>Shared flight</strong> <a href="/geometry-lab" target="_blank" rel="noopener">Geometry laboratory</a> · <a href="/split-showcase?autoplay=1" target="_blank" rel="noopener">45-second preview</a> <span role="status"></span>
    <button id="resumeFlight" hidden>Rejoin flight</button>
    <div id="captainTools" hidden><button id="inviteCrew">Copy crew link</button><button id="inviteScenic">Copy scenic link</button>
    <select aria-label="Pilot seat" id="pilotSeat"></select><button id="giveHelm">Assign pilot</button></div>
    <div id="voyageTools" hidden><button id="startVoyage">Start scenic cruise</button><button id="stopVoyage" hidden>Stop cruise</button><small id="voyageStatus"></small></div>
    <button id="scenicToggle">Passenger window</button>
    <div id="scenicTools" hidden><strong>Passenger window</strong> <span id="scenicPosition"></span>
    <label>View <select id="scenicDirection"><option value="forward">Forward</option><option value="port">Port</option><option value="starboard">Starboard</option><option value="up">Above</option><option value="aft">Aft</option></select></label>
    <label>Lens <select id="scenicLens"><option value="survey">Survey</option><option value="slice">Local slice</option><option value="spectrum">Ana–kata</option></select></label>
    <button id="scenicFull">Full screen</button><button id="scenicPhoto">Save view</button>
    <small>Private camera · shared journey · no flight input</small></div>
`;
  document.querySelector('header').after(panel);
  const status = panel.querySelector('[role=status]');
  const parsed=Scenic.parse(location.hash,sessionStorage.getItem('flightKey')||'');
  const key=parsed.key;
  let scenic=location.hash?parsed.scenic:sessionStorage.getItem('flightScenic')==='1';
  if (location.hash) {
    if (key !== sessionStorage.getItem('flightKey')) sessionStorage.removeItem('flightSession');
    sessionStorage.setItem('flightKey',key);
    sessionStorage.setItem('flightScenic',scenic?'1':'0');
    history.replaceState(null,'',location.pathname);
  }
  let session = sessionStorage.getItem('flightSession'), seq = Date.now(), pilot = false;
  let invite, seatSignature='', latestKeys=[], axis=3, actions=[], pending=false;
  let lastSample=0;
  const held=new Map(), taps=new Set(), octo=OctoKeys.create();
  DedicatedWonders.install();
  FractalFrontier.install();
  const enqueue = (op, extra={}) => {if(!scenic&&actions.length<16) actions.push({op,...extra});};
  const command = (op, extra) => {if(pilot) enqueue(op, extra);};
  async function post(path,data) {
    const res=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json',
      ...(session?{Authorization:session}:{})},body:JSON.stringify(data),signal:AbortSignal.timeout(6000)});
    const result=await res.json();
    if (!res.ok) throw Object.assign(Error(result.error),{status:res.status});
    return result;
  }
  function clear() {octo.clear();held.clear(); taps.clear(); latestKeys=[];}
  window.addEventListener('blur',clear);
  document.addEventListener('visibilitychange',clear);
  const controls=ExpeditionDeck({state,enqueue,clear,held,taps,panel});
  const cinema=FlightCinema(panel,state);
  function keyEvent(e,down){
    const enabled=pilot&&!scenic&&!document.hidden&&!controls.input().walk&&!controls.deckVisible()&&state().ship.phase==='orbit'&&state().screen==='pilot'&&!/INPUT|SELECT|TEXTAREA/.test(e.target?.tagName||'')&&!e.target?.isContentEditable;
    if(!enabled){octo.clear();return;}
    if(octo.event(e,down)){e.preventDefault();e.stopImmediatePropagation();}
  }
  window.addEventListener('keydown',e=>keyEvent(e,true),true);
  window.addEventListener('keyup',e=>keyEvent(e,false),true);
  const seat=panel.querySelector('#pilotSeat');
  panel.querySelector('#giveHelm').onclick=()=>enqueue('seat',{target:seat.value});
  async function copyInvite(mode){if(!invite)return;
    const link=Scenic.link(location.origin,invite,mode);
    try {await navigator.clipboard.writeText(link); status.textContent=mode?'Scenic link copied':'Crew link copied';}
    catch {prompt('Copy this invitation',link);}
  }
  panel.querySelector('#inviteCrew').onclick=()=>copyInvite(false);
  panel.querySelector('#inviteScenic').onclick=()=>copyInvite(true);
  const scenicTools=panel.querySelector('#scenicTools'),toggle=panel.querySelector('#scenicToggle');
  function setScenic(value){
    scenic=value;clear();actions=[];sessionStorage.setItem('flightScenic',scenic?'1':'0');
    document.body.classList.toggle('scenicMode',scenic);scenicTools.hidden=!scenic;
    toggle.textContent=scenic?'Crew controls':'Passenger window';
    controls.suppress(scenic);
  }
  toggle.onclick=()=>setScenic(!scenic);
  panel.querySelector('#startVoyage').onclick=()=>{if(pilot&&confirm('Start the three-stop scenic cruise? The ship will launch and pause at each berth.')){clear();enqueue('tourStart');}};
  panel.querySelector('#stopVoyage').onclick=()=>enqueue('tourStop');
  panel.querySelector('#scenicFull').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{});};
  panel.querySelector('#scenicPhoto').onclick=()=>{const canvas=document.getElementById('canvas');canvas.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='octonion-view.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);},'image/png');};
  function scenicView(){
    const [yaw,pitch]=({forward:[0,0],port:[-Math.PI/2,0],starboard:[Math.PI/2,0],up:[0,Math.PI/2-.05],aft:[Math.PI,0]})[panel.querySelector('#scenicDirection').value]||[0,0];
    return {mode:panel.querySelector('#scenicLens').value,yaw,pitch,width:1,offset:2.2};
  }
  setScenic(scenic);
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
    controls.update(r);
    cinema.sample(s,controls.ports());
    panel.querySelector('#captainTools').hidden=!r.invite;
    invite=r.invite;
    panel.querySelector('#voyageTools').hidden=!pilot||scenic;
    panel.querySelector('#startVoyage').disabled=!!r.tour;
    panel.querySelector('#stopVoyage').hidden=!r.tour;
    const names=new Map(controls.ports().map(p=>[p.id,p.name]));
    const destination=r.approach?names.get(r.approach):r.dock?names.get(r.dock):'Free flight';
    const description=r.flyby?'Wonder circuit '+(r.flyby.index+1)+'/'+r.flyby.total+' · '+names.get(r.flyby.target):r.tour?'Cruise '+(r.tour.index+1)+'/'+r.tour.stops.length+' · '+(r.tour.waiting?'Visiting ':'Towards ')+(names.get(r.tour.stops[r.tour.index])||'destination'):destination;
    panel.querySelector('#voyageStatus').textContent=description;
    panel.querySelector('#scenicPosition').textContent=(description||'Shared expedition')+' · '+r.world.ship.phase;
    if (r.seats && JSON.stringify(r.seats)!==seatSignature) {
      seatSignature=JSON.stringify(r.seats);
      seat.replaceChildren(...r.seats.map(v=>new Option(v.host?'Captain':'Crew '+v.label,v.label,false,v.active)));
    }
    status.textContent=scenic?'Crew '+r.label+' · seated view':pilot?'Pilot · connected':'Crew '+r.label;
    changed();
  }
  async function poll() {
    if (pending) return;
    if (!key) {status.textContent='Open the private flight link from your captain.';return;}
    pending=true;
    let delay=90;const sent=performance.now();
    try {
      if (!session) {
        ({id:session}=await post('/join',{key}));
        sessionStorage.setItem('flightSession',session);
      }
      const keys=scenic||document.hidden||performance.now()-lastSample>350?[]:[...new Set([...latestKeys,...held.values(),...taps])];
      taps.clear();
      const input=controls.input();
      if(scenic||document.hidden||performance.now()-lastSample>350||input.walk||!pilot)octo.clear();
      if(octo.value())input.rotation=octo.value();
      apply(await post('/flight',{seq:++seq,keys,axis,...input,scenic,actions:scenic?[]:actions.splice(0)}));
      delay=Math.max(18,90-(performance.now()-sent));
    } catch(e) {
      clear(); pilot=false; actions=[]; controls.disconnect();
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
      if(delay!==null) delay=1500;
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
  return {command,scenic:()=>scenic,scenicView, deckVisible:controls.deckVisible, sample(keys,hidden,suppressed,view) {
    controls.suppress(suppressed||scenic);cinema.view(scenic?{...scenicView(),focal:view.focal}:view);
    latestKeys=suppressed||scenic?[]:[...keys];
    if(suppressed||scenic){octo.clear();held.clear();taps.clear();}
    axis=hidden;lastSample=performance.now();
  }};
};
