from pathlib import Path
import sys
base=Path(sys.argv[1]).read_text();out=Path(__file__).parent
s=base.replace('BRIDGE 03','FLEET 04').replace('<canvas id="sky" aria-label="Projected higher-dimensional world"></canvas>','<canvas id="sky" aria-label="Projected higher-dimensional world"></canvas><canvas id="fleetLayer" aria-hidden="true"></canvas>')
s=s.replace('</style>', '''#fleetLayer{position:absolute;inset:0;pointer-events:none;width:100vw;height:100vh}#fleetDialog{width:min(860px,94vw);max-height:92vh;overflow:auto;background:#0a1727;color:#e6f4fa;border:1px solid #52768b;border-radius:12px;padding:16px}#fleetDialog::backdrop{background:#02050cce}#fleetPreviewWrap{position:relative}#fleetNodes{position:absolute;inset:0;width:100%;height:100%;cursor:crosshair}#fleetPreview{width:100%;height: min(46vh,380px);background:radial-gradient(ellipse,#233f50,#050c18);border-radius:9px}#fleetDialog h2{margin:0 0 8px}#fleetLayout{display:grid;grid-template-columns:1.65fr 1fr;gap:14px}#fleetDialog label{margin:5px 0}#fleetDialog small{display:block}#fleetStats{font:11px monospace;color:#8ce2e9}#fleetJobs{font-size:11px;margin-top:8px}#fleetJobs select{font-size:11px}#fleetJobStatus{color:#b1e4cf;min-height:15px}@media(max-width:650px){#fleetLayout{grid-template-columns:1fr}} </style>''',1)
s=s.replace('<div id="controls"><label for="mode">','<div id="controls"><button id="fleetOpen">Fleet / ship inspection</button><div id="fleetStats">Mesh renderer starting</div><label for="mode">',1)
s=s.replace('id="zoom" type="range" min="7"','id="zoom" type="range" min="3"')
s=s.replace('<p id="portMessage"', '<div id="fleetJobs"><button id="ally">Form alliance</button><button id="evaStart">Start EVA</button><button id="evaWork">Work together</button><button id="evaEnd">Return aboard</button><div id="fleetJobStatus" role="status"></div></div><p id="portMessage"',1)
modal='''<dialog id="fleetDialog" aria-labelledby="fleetTitle"><h2 id="fleetTitle">Fleet inspection / crew stations</h2><div id="fleetLayout"><div><div id="fleetPreviewWrap"><canvas id="fleetPreview" aria-label="3D ship inspection"></canvas><canvas id="fleetNodes" aria-label="Select assembly station in projection"></canvas></div><small id="inspectStats"></small><label>Distance<input id="inspectDistance" type="range" min="2.4" max="45" value="2.6" step="0.1"></label><label>Orbit<input id="inspectOrbit" type="range" min="0" max="6.28" value="0.65" step="0.01"></label><label>Elevation<input id="inspectPitch" type="range" min="-1.4" max="1.4" value="0.45" step="0.01"></label></div><div><label>Ship design<select id="fleetModel"></select></label><div id="fleetInfo"></div><label>Assembly station<select id="fleetStation"></select></label><button id="fleetAssign">Assign crew station</button><button id="fleetUse">Use as player ship</button><div id="fleetAssignment" role="status"></div><label>Independent observation port<select id="fleetView"><option value="pilot">Pilot</option><option value="port">Port</option><option value="starboard">Starboard</option><option value="aft">Aft</option></select></label><small>Inspection camera only. It never turns the vessel or its navigation heading.</small><button id="fleetClose">Close / return to flight</button></div></div></dialog>'''
s=s.replace('<script>\n\'use strict\';',modal+'<script src="fleet.js"></script><script src="fleet-renderer.js"></script><script>\n\'use strict\';',1)
# add native frames before Node export, no external dependency in core tests
core='''function embeddedFrame(t){return [0,1,2].map(i=>{let v=zero(8);v[i]=1;rotate(v,0,3,t);rotate(v,1,4,-.63*t);return v})}
function evaEligible(docked,crew,allied){return !!docked&&crew>0&&allied}
function evaProgress(current,crew){return Math.min(100,current+Math.min(40,15+5*crew))}
'''
s=s.replace("if(typeof module!=='undefined')module.exports=",core+"if(typeof module!=='undefined')module.exports=",1)
s=s.replace('guidanceForecast,shortcutKey};','guidanceForecast,shortcutKey,embeddedFrame,evaEligible,evaProgress};',1)
# targetList remote vessels, note fleetTargets initialized before initial setTarget call
s=s.replace('function targetList(){return [...ports,','function targetList(){return [...ports,...fleetTargets,',1)
# inject before render functions, initialization before loop
script=(out/'fleet-ui.js').read_text()
s=s.replace('function renderPorts(){',script+'\nfunction renderPorts(){',1)
s=s.replace('renderHull(mesh);if(performance.now()', 'if(!renderFleet(forward,right,up))renderHull(mesh);renderEVA(forward,right,up);if(performance.now()',1)
s=s.replace('while(acc>=1/60){if(guidance', 'while(acc>=1/60){fleetTime+=1/60;if(guidance',1)
s=s.replace('function updatePort(){let p=', 'function updatePort(){let p=',1) # wrappers after initialization
s=s.replace('function targetList(){return [...ports,...fleetTargets,','function targetList(){return [...ports,...(typeof fleetTargets===\'undefined\'?[]:fleetTargets),',1) # TDZ typeof not safe if call earlier; verify below
# correct initial ordering by using early declaration before targetList
s=s.replace("function targetList(){return [...ports,...(typeof fleetTargets==='undefined'?[]:fleetTargets),", "let fleetTargets=[];function targetList(){return [...ports,...fleetTargets,",1)
# base tests unchanged; use additional independent tests
s=s.replace("let k=e.key.toLowerCase();if(dialog.open)","let k=e.key.toLowerCase();if($('fleetDialog').open){if(k==='escape'){e.preventDefault();closeFleet()}e.stopImmediatePropagation();return}if(dialog.open)",1)
(out/'index.html').write_text(s)
