'use strict';
// Public calibration replay, not a blind challenge or an NSR training run.
// Execute only against a trusted local Octonion Spaceflight checkout.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const pinned = {
  "game/hypercomplex.js": "4f18928cfade74b681f5a5fa69042d5333ea818a",
  "game/geometry-discovery.js": "90736a37108b1e9daecc0f065cb2826751653e93",
  "game/split-pilot.js": "ae46d273bc67b806b0834cb1a4d4737c9238f0ef",
  "tools/geometry-discovery.cjs": "17a9e7801d31bb5b900327fe4f1067fd6073af45",
  "tools/geometry-benchmark.cjs": "4bc9850fc6c3d6ff169eb5e2b83298b4893b9887",
  "tools/geometry-system-id.cjs": "ae6001a63c41766b06c224aaa1a113db0c0bb8f4",
  "tools/split-pilot-benchmark.cjs": "0b6b20568e4d3c872688177c2c49f0f2cac4ae16",
  "docs/geometry_table_results.json": "de99a88e89f5e43d9b0403e87ba50880d22f129f",
  "docs/hypercomplex_baseline_v1.json": "862111c828865ceaf5fb5f12749d3b29f730fd64",
  "docs/geometry_discovery_v1_results.json": "6e466a0560ed77dfea323e449f89fc9823172542",
  "docs/split-pilot-results.json": "8b13a0195d2945a620d353393e0665d0c00e352a"
};
const [checkout, profile, output, extra] = process.argv.slice(2);
if (!checkout || !['smoke','full'].includes(profile) || !output || (extra && extra !== '--worker') || process.argv.length > 6)
  throw Error('Usage: node replay.cjs OCTO_CHECKOUT smoke|full NEW_OUTPUT.json');
const root = fs.realpathSync(checkout);
if (fs.existsSync(output)) throw Error('Output already exists');
if (!extra) {
  const result = spawnSync(process.execPath, ['--max-old-space-size=256', __filename, root, profile, path.resolve(output), '--worker'],
    {stdio:'inherit', timeout:profile==='smoke'?60000:300000, windowsHide:true});
  if (result.error) throw result.error;
  process.exitCode = result.status === 0 ? 0 : 1;
} else {
  // Git blob SHA-1 is a source pin, not an authentication mechanism. Accept Git's Windows CRLF conversion.
  for (const [name, expected] of Object.entries(pinned)) {
    const file=path.join(root,name);
    const real=fs.realpathSync(file);
    if (path.relative(root,real).startsWith('..') || path.isAbsolute(path.relative(root,real))) throw Error('Source escapes checkout: '+name);
    const bytes=Buffer.from(fs.readFileSync(real,'utf8').replace(/\r\n/g,'\n'),'utf8');
    const got=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
    assert.equal(got,expected,'Source changed: '+name);
  }
  const at = name => require(path.join(root,name));
  const read = name => JSON.parse(fs.readFileSync(path.join(root,name),'utf8'));
  const H=at('game/hypercomplex.js'), D=at('tools/geometry-discovery.cjs');
  const B=at('tools/geometry-benchmark.cjs'), S=at('tools/geometry-system-id.cjs');
  const P=at('tools/split-pilot-benchmark.cjs');
  const table=read('docs/geometry_table_results.json'), baseline=read('docs/hypercomplex_baseline_v1.json');
  const system=read('docs/geometry_discovery_v1_results.json'), split=read('docs/split-pilot-results.json');
  const summary=(e)=>({seed:e.seed,success:e.success,distance:e.distance,steps:e.steps});
  const compare=(a,b,fields)=>{
    for (const key of fields) {
      if (typeof b[key]==='number' && !Number.isInteger(b[key]))
        assert.ok(Number.isFinite(a[key]) && Math.abs(a[key]-b[key])<=1e-8, key+': '+a[key]+' vs '+b[key]);
      else assert.deepEqual(a[key],b[key],key);
    }
  };
  const result={schema:'octo.geometry.calibration_replay/1',profile,source_revision:'16529d1390bd9e8b8e30ccf7e34baf16b2a7028a',
    node:process.version,platform:process.platform,scope:'public deterministic replay, not independent held-out verification',rows:[],failures:[]};
  const started=process.hrtime.bigint(), cpu=process.cpuUsage();
  function check(id,run) {
    try { result.rows.push({id,status:'match',observed:run()}); }
    catch(e){result.failures.push({id,error:String(e.message)});result.rows.push({id,status:'failure'});}
  }
  const modes=profile==='smoke'?['octonion','split-quaternion']:H.ids;
  for (const mode of modes) {
    check('table/'+mode,()=>{
      const actual=D.survey(mode),expected=table.results.find(r=>r.geometry===mode);
      const measured={products:actual.table.dimension**2,associativity:actual.analysis.associativity,
        identity:!!actual.analysis.identity,zeroDivisor:actual.analysis.zeroDivisor,zeroTests:actual.analysis.zeroTests,rank:actual.span.rank};
      compare(measured,expected,['products','associativity','identity','zeroDivisor','zeroTests','rank']);return measured;
    });
    check('baseline/'+mode,()=>{
      const seeds=profile==='smoke'?[101]:baseline.evaluation;
      const actual=B.compare(mode,baseline.steering,baseline.development,seeds,baseline.limit);
      const expected=baseline.results.find(r=>r.geometry===mode), observed={};
      for(const arm of ['teacher','learned','neutral']){
        observed[arm]=actual[arm].map(summary);
        for(const e of observed[arm])compare(e,expected[arm].results.find(r=>r.seed===e.seed),['seed','success','distance','steps']);
      }
      return observed;
    });
    check('actuator/'+mode,()=>{
      const seeds=profile==='smoke'?[211]:system.seeds;
      const actual=S.run(mode,'native',seeds,system.limit);
      const expected=system.results.find(r=>r.geometry===mode), observed={probes:actual.model.probes};
      compare(observed,expected,['probes']);
      for(const arm of ['teacher','learned']){
        observed[arm]=actual[arm].map(summary);
        for(const e of observed[arm])compare(e,expected[arm].find(r=>r.seed===e.seed),['seed','success','distance','steps']);
      }
      return observed;
    });
  }
  check('split/indirect',()=>{
    const seeds=profile==='smoke'?[463]:split.seeds, trials=P.run(seeds);
    for(const e of trials)compare(e,split.results.find(r=>r.seed===e.seed),['seed','targetQ','success','distance','steps','minQ','baselineSuccess','baselineDistance']);
    return trials;
  });
  result.cpu_microseconds=process.cpuUsage(cpu);result.elapsed_nanoseconds=String(process.hrtime.bigint()-started);
  fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
  console.log(JSON.stringify({profile,matched:result.rows.filter(r=>r.status==='match').length,failed:result.failures.length,output}));
  if(result.failures.length)process.exitCode=1;
}
