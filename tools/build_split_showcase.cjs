'use strict';
const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'../game');
const names=["preview-health.js","hypercomplex.js","split-pilot.js","split-showcase-data.js","split-showcase.js","split-showcase-ui.js"];
function build(){const shell=fs.readFileSync(path.join(root,'split-showcase-shell.html'),'utf8');if(!shell.includes('<!-- PREVIEW_SCRIPTS -->'))throw Error('Missing preview marker');
 return shell.replace('<!-- PREVIEW_SCRIPTS -->',names.map(name=>{const s=fs.readFileSync(path.join(root,name),'utf8').trimEnd();if(/<\/script/i.test(s))throw Error('Unsafe script literal '+name);return '<script data-module="'+name+'">\n'+s+'\n</script>';}).join('\n'));}
if(require.main===module){const out=path.join(root,'split-showcase.html'),html=build();if(process.argv.includes('--check')){if(fs.readFileSync(out,'utf8')!==html)throw Error('Preview bundle stale; run node tools/build_split_showcase.cjs');console.log('PASS: self-contained preview matches sources');}else{fs.writeFileSync(out,html);console.log('Built '+out);}}
module.exports={build,names};
