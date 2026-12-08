(function(root){'use strict';
const A=root.Adventure;
function mount({state,changed,mark,guide}){
 const $=id=>document.getElementById(id),panel=$('storyPanel'),journal=$('storyJournal'),choices=$('storyChoices'),routes=$('storyRoutes');
 let storage;try{storage=root.localStorage}catch{}let s=A.load(storage),signature='',warning='';
 function persist(){warning=A.save(storage,s)?'':'Journal storage unavailable. Export a copy before closing.'}
 function button(parent,label,fn,disabled=false){let b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.onclick=()=>{fn();signature='';refresh()};parent.append(b);return b}
 function refresh(){const g=state(),objects=root.Game.objects(g);if(A.arrive(s,g,objects))persist();
 const n=A.available(s),d=A.target(s),orbit=g.aboard&&g.ship.phase==='orbit',stopped=orbit&&g.ship.orbitSpeed<=.08&&!g.route;
 const sig=JSON.stringify([s.facts,s.history,orbit,stopped,g.aboard,g.screen,g.ship.phase,warning]);if(sig===signature)return;signature=sig;
 $('storyHint').textContent=!A.has(s,'started')?'Meet your guide, or collapse this panel to explore freely.':d&&!orbit?(g.aboard?'Use the pilot seat, then hold Q to reach orbit in a VTOL craft. Runway craft needs forward speed.':'Walk to your courier at the landing pad and press E to board.'):A.hint(s);
 $('storySpeaker').textContent=n?n.speaker:A.has(s,'chapterComplete')?'Chapter 1 complete':'Expedition journal';
 $('storyText').textContent=n?n.text:(s.history.at(-1)||'No conversations recorded yet.');
 choices.replaceChildren();if(n)for(const c of n.choices)button(choices,c.label,()=>{if(A.choose(s,n.id,c.id))persist()});
 routes.replaceChildren();for(const t of A.destinations.filter(x=>A.unlocked(s,x.id))){const o=objects.find(x=>x.id===t.id);if(!o)continue;const row=document.createElement('div');row.className='story-route';const title=document.createElement('strong');title.textContent=t.label+(A.has(s,'visited:'+t.id)?' · visited':'');row.append(title);const actions=document.createElement('div');actions.className='actions';row.append(actions);button(actions,'Mark on radar',()=>mark(o));button(actions,'Guided flight',()=>guide(o),!orbit);if(A.canFast(s,t.id))button(actions,'Fast travel',()=>{if(A.fastTravel(s,g,o)){mark(o);g.notice='Story transit to '+o.name+'.';changed()}},!stopped);routes.append(row)}
 journal.replaceChildren();for(const entry of s.history){const p=document.createElement('p');p.textContent=entry;journal.append(p)}
 $('storySaveStatus').textContent=warning||'Journal progress is saved in this browser when available. Flight position is not saved.';
 }
 $('storyExport').onclick=()=>{$('storyTransfer').value=JSON.stringify(s,null,2);$('storyTransfer').focus();$('storyTransfer').select()};
 $('storyImport').onclick=()=>{try{let raw=JSON.parse($('storyTransfer').value);if(raw.version!==A.VERSION||!Array.isArray(raw.facts))throw Error('Unsupported journal');if(!confirm('Replace this story journal with the imported copy?'))return;s=A.normalize(raw);persist();signature='';refresh()}catch(e){$('storySaveStatus').textContent='Import failed: '+e.message}};
 $('storyRestart').onclick=()=>{if(confirm('Restart the story? Your current flight is unchanged.')){s=A.create();persist();signature='';refresh()}};
 panel.hidden=false;refresh();return {refresh};
}
root.AdventureUI={mount};
})(globalThis);
