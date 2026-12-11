/* Passenger view: private camera, shared ship, no input authority. */
(function(root){'use strict';
function parse(fragment,previous=''){const raw=fragment.replace(/^#/,'')||previous;const scenic=raw.startsWith('scenic:');return {key:scenic?raw.slice(7):raw,scenic};}
function link(origin,invite,scenic=false){return origin+'/#'+(scenic?'scenic:':'')+invite}
function stops(ports,position){const anchor=ports.find(p=>p.id==='anchorage'), candidates=ports.filter(p=>(p.sector||p.frontier)&&Array.isArray(p.p)&&p.p.length===8&&p.p.every(Number.isFinite));const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));const result=[];let p=position;
 if(anchor){result.push(anchor.id);p=anchor.p}
 for(let i=0;i<2&&candidates.length;i++){candidates.sort((a,b)=>dist(a.p,p)-dist(b.p,p)||a.id.localeCompare(b.id));const q=candidates.shift();result.push(q.id);p=q.p}
 return result;
}
const api={parse,link,stops};if(typeof module!=='undefined')module.exports=api;else root.Scenic=api;
})(globalThis);
