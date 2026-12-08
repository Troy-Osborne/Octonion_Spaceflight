'use strict';
const fs=require('node:fs');
const path=require('node:path');
function archive(directory,seed){
  // The seed was validated by the generator before a flight is constructed.
  const file=directory&&path.join(directory,'survey-v1-'+Number(seed)+'.json');
  return {
    load(){
      if(!file)return [];
      try{
        const ids=JSON.parse(fs.readFileSync(file,'utf8'));
        if(!Array.isArray(ids)||ids.some(id=>typeof id!=='string'))throw Error('Invalid survey archive');
        return ids;
      }catch(e){if(e.code==='ENOENT')return [];throw e;}
    },
    save(ids){
      if(!file)return;
      fs.mkdirSync(directory,{recursive:true});
      fs.writeFileSync(file+'.tmp',JSON.stringify([...ids]),{mode:0o600});
      fs.renameSync(file+'.tmp',file);
    }
  };
}
module.exports={archive};
