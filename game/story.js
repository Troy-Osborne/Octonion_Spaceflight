/* Story rules: deterministic, data-only prerequisites and consequences. */
(function(root){'use strict';
const VERSION=1, STORAGE='octonion.story.v1';
const nodes=[
{id:'welcome',speaker:'Tavi • Aster guide',text:'Welcome to Aster. The sky is larger than it looks. A relay has been calling from a direction our ordinary windows cannot see.',requires:[],choices:[
{id:'curious',label:'Show me how to find it.',set:['started','trust','relayUnlocked'],reply:'Take the courier into orbit. The journal can mark the Ana relay or guide you there.'},
{id:'independent',label:'I would rather explore at my own pace.',set:['started','relayUnlocked'],reply:'Of course. The journal will be here whenever you want a hint.'}]},
{id:'relay',speaker:'Ana relay • recovered transmission',text:'Two calculations, identical ingredients, different answers. Someone left this message for a visitor who could turn beyond three dimensions.',requires:['started','visited:ana'],choices:[
{id:'investigate',label:'Record the strange transmission.',set:['relayClue','archiveUnlocked'],reply:'A second signal points to the Associator Rift. Its two paths may explain the message.'},
{id:'cautious',label:'Ask for a safe route before investigating.',set:['relayClue','archiveUnlocked','caution'],reply:'The signal is peaceful. You can use guided flight or explore manually.'}]},
{id:'archive',speaker:'Orra • remote archivist',text:'The pink and cyan paths use different groupings of the same octonion products. Their difference is the clue, not a malfunction.',requires:['relayClue','visited:geometry-associator'],choices:[
{id:'share',label:'Share the discovery with Aster.',set:['archiveClue','homeUnlocked','shared'],reply:'Tavi is waiting at Aster Anchorage. You have helped the archive.'},
{id:'keep',label:'Keep a private copy and ask another question.',set:['archiveClue','homeUnlocked','private'],reply:'Your notes are yours. Tavi can explain what the signal means.'}]},
{id:'return',speaker:'Tavi • Anchorage radio',text:'You found the secret of the two paths. This was an invitation to explore, not a threat. What should we study next?',requires:['archiveClue','visited:anchorage'],choices:[
{id:'science',label:'Help map more mathematical wonders.',set:['chapterComplete','scientist'],reply:'The geometry atlas is yours to explore. Every new frame may reveal something.'},
{id:'rescue',label:'Help other travellers find their way.',set:['chapterComplete','helper'],reply:'Your discoveries will help future travellers. The next expedition is yours to choose.'}]}
];
const destinations=[{id:'ana',gate:'relayUnlocked',label:'Ana relay'},{id:'geometry-associator',gate:'archiveUnlocked',label:'Associator Rift'},{id:'anchorage',gate:'homeUnlocked',label:'Aster Anchorage'}];
const allowed=new Set(nodes.flatMap(n=>n.choices.flatMap(c=>c.set)).concat(destinations.map(d=>'visited:'+d.id)));
function create(){return {version:VERSION,facts:[],history:[]}}
function normalize(raw){const s=create();if(!raw||raw.version!==VERSION)return s;s.facts=Array.isArray(raw.facts)?[...new Set(raw.facts.filter(x=>allowed.has(x)))]:[];s.history=Array.isArray(raw.history)?raw.history.filter(x=>typeof x==='string').slice(-40).map(x=>x.slice(0,300)):[];return s}
const has=(s,f)=>s.facts.includes(f);
function add(s,f){if(allowed.has(f)&&!has(s,f))s.facts.push(f)}
function available(s){return nodes.find(n=>n.requires.every(f=>has(s,f))&&!n.choices.some(c=>c.set.every(f=>has(s,f))))||null}
function choose(s,nodeId,choiceId){const n=available(s);if(!n||n.id!==nodeId)return false;const c=n.choices.find(x=>x.id===choiceId);if(!c)return false;c.set.forEach(f=>add(s,f));s.history.push(n.speaker+': '+c.reply);s.history=s.history.slice(-40);return true}
function unlocked(s,id){return destinations.some(d=>d.id===id&&has(s,d.gate))}
function visit(s,id){if(!unlocked(s,id)||has(s,'visited:'+id))return false;add(s,'visited:'+id);s.history.push('Visited '+destinations.find(d=>d.id===id).label+'.');return true}
function target(s){return destinations.find(d=>unlocked(s,d.id)&&!has(s,'visited:'+d.id))||null}
function canFast(s,id){return unlocked(s,id)&&has(s,'visited:'+id)}
function hint(s){if(has(s,'chapterComplete'))return 'Chapter complete. Explore the atlas or revisit your discoveries.';let n=available(s);if(n)return 'A conversation is ready: '+n.speaker;let d=target(s);return d?'Travel to '+d.label+'. Use guided flight, or navigate there yourself.':'Explore freely and check the journal.'}
function load(storage){try{return normalize(JSON.parse(storage.getItem(STORAGE)))}catch{return create()}}
function save(storage,s){try{storage.setItem(STORAGE,JSON.stringify(normalize(s)));return true}catch{return false}}
function arrive(s,g,objects){if(!g.aboard||g.ship.phase!=='orbit'||g.ship.orbitSpeed>.12)return false;let changed=false;for(const d of destinations){const o=objects.find(x=>x.id===d.id);if(o&&Math.hypot(...o.p.map((v,i)=>v-g.ship.p[i]))<=.35)changed=visit(s,d.id)||changed}return changed}
function fastTravel(s,g,o){if(!o||!canFast(s,o.id)||!g.aboard||g.ship.phase!=='orbit'||g.ship.orbitSpeed>.08||g.route||!Array.isArray(o.p)||o.p.length!==8||!o.p.every(Number.isFinite))return false;g.ship.p=o.p.slice();g.ship.orbitSpeed=0;return true}
const api={arrive,fastTravel,VERSION,STORAGE,nodes,destinations,create,normalize,has,available,choose,visit,unlocked,target,canFast,hint,load,save};
if(typeof module!=='undefined')module.exports=api;else root.Adventure=api;
})(globalThis);
