'use strict';

const assert=require('node:assert/strict');
const child=require('node:child_process');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const zlib=require('node:zlib');
const {select}=require('./news');

const sandbox=fs.mkdtempSync(path.join(os.tmpdir(),'meridian-'));
const input=path.join(sandbox,'input');
const output=path.join(sandbox,'output');
function run() {
  child.execFileSync(process.execPath,[path.join(__dirname,'main.ts'),'--input-dir',input,'--output-dir',output]);
  const data=fs.readFileSync(path.join(output,'entry.png'));
  assert.deepEqual([...data.subarray(0,8)],[137,80,78,71,13,10,26,10]);
  const w=data.readUInt32BE(16), h=data.readUInt32BE(20);
  assert.deepEqual([w,h],[896,1024]);
  assert(Math.max(w,h)<=1024 && w/h>=.5 && w/h<=2);
  assert(data.length<=1048576);
  const segments=[];
  for(let i=8;i<data.length;){
    const len=data.readUInt32BE(i),name=data.toString('ascii',i+4,i+8);
    if(name==='IDAT')segments.push(data.subarray(i+8,i+8+len));
    i+=len+12;
  }
  assert.equal(zlib.inflateSync(Buffer.concat(segments)).length,h*(3*w+1));
  return data;
}

try{
  const fallback=run();
  assert.deepEqual(run(),fallback);
  fs.mkdirSync(input);
  fs.writeFileSync(path.join(input,'news.json'),'{broken');
  assert.deepEqual(run(),fallback);
  const md='# World News\n## Orchard opens solar-powered sorting shed\nTwelve growers helped fund the site.\nSource: Orchard Council\n## Library presents winter recital\nThe performance starts at noon.\n';
  const json=JSON.stringify({stories:[
    {headline:'Orchard opens solar-powered sorting shed',category:'Energy',location:'Westport'},
    {headline:'Night ferry adds a Sunday crossing',description:'Two departures leave after sundown.'}
  ]});
  fs.writeFileSync(path.join(input,'news.md'),md);
  const mdOnly=run();
  assert.notDeepEqual(mdOnly,fallback);
  fs.writeFileSync(path.join(input,'news.json'),json);
  const combined=run();
  assert.deepEqual(combined,run());
  assert.notDeepEqual(combined,mdOnly);
  fs.unlinkSync(path.join(input,'news.md'));
  assert.notDeepEqual(combined,run());
  const selection=select(md,json).stories;
  assert.equal(selection.length,3);
  assert.equal(selection[0].summary,'Twelve growers helped fund the site.');
  assert.equal(selection[0].source,'Orchard Council');
  assert.match(selection[1].title,/ferry/);
  assert.match(selection[2].title,/recital/);
  console.log('PNG decodes, fits the limits, repeats exactly, and incorporates both optional inputs.');
} finally {
  // Only this process's freshly-created temporary directory.
  const resolved=path.resolve(sandbox);
  assert.equal(path.dirname(resolved),path.resolve(os.tmpdir()));
  assert(path.basename(resolved).startsWith('meridian-'));
  fs.rmSync(resolved,{recursive:true,force:true});
}
