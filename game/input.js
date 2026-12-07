(function(root){'use strict';
const actions=['w','a','s','d','q','z','e','r','b','m','escape','+','-','interact'];
const defaults={deadzone:.22,xAxis:0,yAxis:1,invertX:false,invertY:false,buttons:{w:12,s:13,a:14,d:15,q:7,z:6,b:1,interact:0,m:3,escape:9,e:4,r:5,'+':2,'-':8},device:'auto',video:'balanced',audio:true,volume:.3};
const validIndex=n=>Number.isInteger(n)&&n>=-1&&n<128;
function prefs(raw={}){raw=raw&&typeof raw==='object'?raw:{};let p={...defaults,buttons:{...defaults.buttons}};for(let k of ['xAxis','yAxis'])if(validIndex(raw[k]))p[k]=raw[k];for(let k of ['invertX','invertY','audio'])if(typeof raw[k]==='boolean')p[k]=raw[k];for(let [k,lo,hi] of [['deadzone',.05,.95],['volume',0,1]])if(Number.isFinite(raw[k]))p[k]=Math.max(lo,Math.min(hi,raw[k]));if(['low','balanced','high'].includes(raw.video))p.video=raw.video;if(raw.device==='auto'||raw.device==='none'||Number.isInteger(raw.device)&&raw.device>=0&&raw.device<128)p.device=raw.device;for(let k of Object.keys(p.buttons))if(validIndex(raw.buttons?.[k]))p.buttons[k]=raw.buttons[k];return p}
function load(){try{return prefs(JSON.parse(localStorage.getItem('octo07.preferences')||'{}'))}catch{return prefs()}}
function save(p){try{localStorage.setItem('octo07.preferences',JSON.stringify(prefs(p)));return true}catch{return false}}
function padKeys(g,p){let out=new Set();if(!g||!g.connected)return out;let x=(g.axes[p.xAxis]||0)*(p.invertX?-1:1),y=(g.axes[p.yAxis]||0)*(p.invertY?-1:1);if(x>p.deadzone)out.add('d');if(x< -p.deadzone)out.add('a');if(y>p.deadzone)out.add('s');if(y< -p.deadzone)out.add('w');for(let [k,i] of Object.entries(p.buttons))if(i>=0&&(g.buttons[i]?.pressed||g.buttons[i]?.value>.55))out.add(k);return out}
function clean(a){return Array.isArray(a)?[...new Set(a.filter(k=>actions.includes(k)))]:[]}
function edges(now,old){return [...now].filter(k=>!old.has(k))}
function merge(...sources){return new Set(sources.flatMap(s=>[...s]))}
function remoteKeys(snapshot,age){return new Set(age<=450&&snapshot?.active?clean(snapshot.keys):[])}
const api={actions,defaults,prefs,load,save,padKeys,clean,edges,merge,remoteKeys};if(typeof module!=='undefined')module.exports=api;else root.OctoInput=api;
})(globalThis);
