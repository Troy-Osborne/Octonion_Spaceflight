'use strict';
const {execFileSync}=require('node:child_process');
const path=require('node:path');
function generate(seed=process.env.OCTO_UNIVERSE_SEED || '74021') {
  if (!/^[0-9]{1,9}$/.test(String(seed))) throw Error('Universe seed must be 1–9 digits');
  const data=execFileSync(process.env.SWIPL || 'swipl',['-q','-s',path.join(__dirname,'universe.pl'),'--',String(seed)],{encoding:'utf8',timeout:15000});
  const ports=JSON.parse(data);
  if (!Array.isArray(ports) || ports.length!==72 || new Set(ports.map(v=>v.id)).size!==72 || ports.some(v=>!Array.isArray(v.p)||v.p.length!==8 || !v.p.every(Number.isFinite) || (v.wonder&&!require('./wonders.js').valid(v.wonder)))) throw Error('Incomplete Prolog universe');
  return ports;
}
function learn(observations) {
  return new Promise((resolve,reject)=>{
    const child=require('node:child_process').execFile(process.env.SWIPL||'swipl',
      ['-q','-s',path.join(__dirname,'universe.pl'),'--','learn'],{timeout:5000},(error,stdout)=>{
        if(error)return reject(error);
        try{resolve(JSON.parse(stdout));}catch(e){reject(e);}
      });
    child.stdin.on('error',reject);
    child.stdin.end(JSON.stringify(observations));
  });
}
module.exports={generate,learn};
