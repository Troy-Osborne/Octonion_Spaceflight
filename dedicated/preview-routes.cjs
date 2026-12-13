'use strict';
// Explicit public read-only routes. Does not expose flight state or credentials.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const game=path.join(__dirname,'../game');
const aliases=new Map([
 ['/geometry-lab','hypercomplex-lab.html'],['/geometry-lab/','hypercomplex-lab.html'],
 ['/split-showcase','split-showcase.html'],['/geometry-lab/split-showcase','split-showcase.html']
]);
for(const name of ['hypercomplex-lab.html','hypercomplex.js','hypercomplex-ui.js','split-showcase.html']){
 aliases.set('/'+name,name);aliases.set('/geometry-lab/'+name,name);
}
function preview(req,res){
 if(!['GET','HEAD'].includes(req.method))return false;
 const url=req.url.split('?')[0];
 function send(status,type,data){res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','Content-Length':Buffer.byteLength(data)});res.end(req.method==='HEAD'?undefined:data);return true;}
 if(url==='/preview-health'){
  let result;
  try{
   const html=fs.readFileSync(path.join(game,'split-showcase.html'),'utf8');
   const expected=['preview-health.js','hypercomplex.js','split-pilot.js','split-showcase-data.js','split-showcase.js','split-showcase-ui.js'];
   const missing=expected.filter(n=>!html.includes('data-module="'+n+'"'));
   result={schema:'octo.preview.http_health/1',available:missing.length===0,scope:'Server bundle presence only; browser rendering verified by on-page checks',bytes:Buffer.byteLength(html),sha256:crypto.createHash('sha256').update(html).digest('hex'),missing};
  }catch{result={schema:'octo.preview.http_health/1',available:false,scope:'Preview file unavailable; check deployed branch and rebuild flight'};}
  return send(result.available?200:503,'application/json; charset=utf-8',JSON.stringify(result));
 }
 const name=aliases.get(url);if(!name)return false;
 try{return send(200,name.endsWith('.html')?'text/html; charset=utf-8':'text/javascript; charset=utf-8',fs.readFileSync(path.join(game,name)));}
 catch{return send(503,'text/plain; charset=utf-8','Preview asset unavailable. Check deployed branch and rebuild flight.');}
}
module.exports={preview};
