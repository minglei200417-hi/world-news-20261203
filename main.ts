'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {render}=require('./edition');

function readInput(directory,file) {
  // The sandbox file is optional; cap total work even for very large feeds.
  const limit=2*1024*1024;
  let fd;
  try {
    fd=fs.openSync(path.join(directory,file),'r');
    const stat=fs.fstatSync(fd);
    if(!stat.isFile() || stat.size>limit)return '';
    return fs.readFileSync(fd,'utf8');
  } catch(err) {
    if(err.code==='ENOENT'||err.code==='ENOTDIR'||err.code==='EISDIR')return '';
    throw err;
  } finally {
    if(fd!==undefined)fs.closeSync(fd);
  }
}

function main(args=[]) {
  let input='/input', output='/output';
  for(let i=0;i<args.length;i+=2){
    const key=args[i],value=args[i+1];
    if(!value || !['--input-dir','--output-dir'].includes(key))
      throw Error('Usage: node main.ts [--input-dir DIRECTORY] [--output-dir DIRECTORY]');
    if(key==='--input-dir')input=value;else output=value;
  }
  const result=render(readInput(input,'news.md'),readInput(input,'news.json'));
  if(result.length>1048576)throw Error('Encoded image exceeds 1 MiB');
  fs.mkdirSync(output,{recursive:true});
  fs.writeFileSync(path.join(output,'entry.png'),result);
}
if(require.main===module)main(process.argv.slice(2));
module.exports={main};
