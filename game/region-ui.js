(function(root){'use strict';
const R=root.Region;
const palette={edge:'#0b1820',outpost:'#314c43',building:'#6a7b80',runway:'#4b5359',settlement:'#596e5a',road:'#a99e7c',water:'#23536a',marsh:'#486d62',grass:'#385c46',ridge:'#71816c'};
let tileCache=null,tileKey='';
function draw(ctx,s,zoom=1){
 const w=R.world(s.region),W=960,H=600,focus=s.aboard?s.ship:s.person,scale=Math.max(3,Math.min(24,8*zoom)),view={x:focus.x-W/2/scale,y:focus.y-H/2/scale};
 const X=x=>(x-view.x)*scale,Y=(y,z=0)=>(y-view.y)*scale-z*scale*.42;
 const key=JSON.stringify(w.profile);
 if(tileKey!==key||!tileCache){tileKey=key;tileCache=document.createElement('canvas');tileCache.width=192*3;tileCache.height=144*3;const c=tileCache.getContext('2d');for(let y=R.bounds.top;y<R.bounds.bottom;y++)for(let x=R.bounds.left;x<R.bounds.right;x++){let t=R.sample(w,x+.5,y+.5);c.fillStyle=palette[t.kind];c.fillRect((x-R.bounds.left)*3,(y-R.bounds.top)*3,3,3);if(['grass','marsh','ridge'].includes(t.kind)&&R.noise(x,y,w.profile.seed)>.77){c.fillStyle=t.kind==='marsh'?'#99a873':'#64876a';c.fillRect((x-R.bounds.left)*3+1,(y-R.bounds.top)*3,1,2)}}}
 ctx.fillStyle=palette.edge;ctx.fillRect(0,0,W,H);ctx.imageSmoothingEnabled=false;ctx.drawImage(tileCache,X(R.bounds.left),Y(R.bounds.top),192*scale,144*scale);
 const line=(a,b,color,width)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(X(a.x),Y(a.y));ctx.lineTo(X(b.x),Y(b.y));ctx.stroke()};
 const box=(x,y,ww,hh,z,color)=>{ctx.fillStyle=color;ctx.fillRect(X(x),Y(y,z),ww*scale,hh*scale)};
 const label=(t,x,y,color='#e5eee4')=>{ctx.font='13px system-ui';ctx.textAlign='center';ctx.fillStyle='#0b1a20da';const m=ctx.measureText(t).width;ctx.fillRect(x-m/2-4,y-13,m+8,17);ctx.fillStyle=color;ctx.fillText(t,x,y)};
 for(const r of w.roads){line(r.a,r.b,'#34483c',r.width*scale*2.3);line(r.a,r.b,'#a79e7d',r.width*scale*1.5);line(r.a,r.b,'#d0c5a3',1)}
 for(const site of w.sites){const a=site.runway;box(a.left,a.top,a.right-a.left,a.bottom-a.top,0,'#4e5960');for(let x=a.left+1;x<a.right-1;x+=3)box(x,(a.top+a.bottom)/2-.08,1.7,.16,0,'#d0d8c5');ctx.strokeStyle='#bce0c7';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(X(site.pad.x),Y(site.pad.y),Math.max(5,scale*1.5),0,2*Math.PI);ctx.stroke();
 const buildings=site.id==='aster'?root.Game.rooms.map(b=>({...b,hgt:b.z||1})):site.buildings;for(const b of buildings){box(b.x+.4,b.y+.6,b.w,b.h,0,'#182b32');box(b.x,b.y,b.w,b.h,b.hgt,'#678d91');box(b.x+.2,b.y+.2,b.w-.4,b.h-.4,b.hgt,'#395c61');box(b.x+.4,b.y+.3,b.w-.8,.28,b.hgt,'#a9d5c2')}
 if(site.id==='aster')for(let i=0;i<8;i++)box(4,10-i*.5,3,.32,i*.25,'#93a99b');
 label(site.name,X(site.x),Y(site.y-10),'#cceee2');
 }
 function actor(p,color,angle=0,air=false){let x=X(p.x),y=Y(p.y,p.alt||p.z||0);ctx.fillStyle='#10252a99';ctx.beginPath();ctx.ellipse(x,Y(p.y),scale*.95,scale*.46,0,0,Math.PI*2);ctx.fill();ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.fillStyle=color;ctx.strokeStyle='#d8ece4';ctx.lineWidth=1.5;ctx.beginPath();if(air){ctx.moveTo(scale*1.8,0);ctx.lineTo(-scale,-scale);ctx.lineTo(-scale*.5,0);ctx.lineTo(-scale,scale)}else{ctx.rect(-scale*.8,-scale*.55,scale*1.6,scale*1.1)}ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
 actor(s.ship,'#80b9cb',s.ship.yaw,true);if(!s.region.driving)actor(s.region.rover,'#d7b774');
 if(!s.aboard){if(s.region.driving)actor(s.person,'#e1c87d');else{ctx.fillStyle='#f5db9d';ctx.beginPath();ctx.arc(X(s.person.x),Y(s.person.y,s.person.z),Math.max(3,scale*.4),0,Math.PI*2);ctx.fill()}label(s.region.driving?'YOU · ROVER':'YOU',X(s.person.x),Y(s.person.y,s.person.z)-12)}
 else label('COURIER',X(s.ship.x),Y(s.ship.y,s.ship.alt)-13);
 ctx.fillStyle='#0d2028df';ctx.fillRect(14,H-49,445,35);ctx.fillStyle='#cce7e1';ctx.font='13px system-ui';ctx.textAlign='left';ctx.fillText('ASTER REGION  •  '+w.profile.preset+'  •  '+Math.round(focus.x)+', '+Math.round(focus.y)+'  •  '+(s.aboard?'ALT '+s.ship.alt.toFixed(1):s.region.driving?'ROVER':'ON FOOT'),25,H-27);
 // North-up regional minimap.
 const mx=W-212,my=H-158,mw=192,mh=144;ctx.globalAlpha=.94;ctx.drawImage(tileCache,mx,my,mw,mh);ctx.globalAlpha=1;ctx.strokeStyle='#a6c4c2';ctx.strokeRect(mx,my,mw,mh);
 for(const p of w.sites){ctx.fillStyle='#e4dba6';ctx.fillRect(mx+p.x-R.bounds.left-2,my+p.y-R.bounds.top-2,4,4)}ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(mx+focus.x-R.bounds.left,my+focus.y-R.bounds.top,3,0,Math.PI*2);ctx.fill();
}
root.RegionUI={draw};
})(globalThis);
