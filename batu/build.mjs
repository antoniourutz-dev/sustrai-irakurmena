// Static assembly. Fetch only the public HitzBira runtime at a fixed revision.
// A host-side build keeps the two source trees independently updatable.
import fs from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,extname} from 'node:path';
import assert from 'node:assert/strict';
const rev='93036f47061585dad697f52430173b064ea61186';
const tmp=await fs.mkdtemp(join(tmpdir(),'hitzbira-'));
const put=async(name,value)=>{const dst=join('dist',name);await fs.mkdir(join(dst,'..'),{recursive:true});await fs.writeFile(dst,value)};
const read=path=>fs.readFile(path,'utf8');
await fs.mkdir('dist',{recursive:true});
for(const f of await fs.readdir('.')){
  if(f.startsWith('.')||['dist','tests','node_modules','scripts','supabase','docs','api','vercel.json','batu','package.json','package-lock.json'].includes(f)||/\.(sql|md|cjs|mjs)$/.test(f))continue;
  await fs.cp(f,join('dist',f),{recursive:true});
}
for(const f of await fs.readdir('batu')){
  if(/\.(html|js|css)$/.test(f))await put('batu/'+f,await read('batu/'+f));
}
const files=async(url)=>{
  const response=await fetch(url,{signal:AbortSignal.timeout(24000)});
  if(!response.ok)throw Error(response.status+' '+url);
  return Buffer.from(await response.arrayBuffer());
};
let mirror=false;
try{
  const path=join(tmp,'public.tgz');
  await fs.writeFile(path,await files('https://codeload.github.com/antoniourutz-dev/hitzbira/tar.gz/'+rev));
  execFileSync('tar',['-xzf',path,'-C',tmp,'--strip-components=1']);
  mirror=true;
}catch(e){console.warn('Archive unavailable, using pinned individual files',e.message)}
const get=async path=>{
  if(mirror)return fs.readFile(join(tmp,path));
  for(let i=0;i<3;i++)try{return await files('https://raw.githubusercontent.com/antoniourutz-dev/hitzbira/'+rev+'/'+path)}catch(e){if(i===2)throw e;}
};
const manifest=(await get('sw.js')).toString().match(/ASSETS=(\[.*?\]);/)[1];
const runtime=JSON.parse(manifest).filter(s=>/^\/[a-zA-Z0-9._/-]+$/.test(s)&&!s.includes('..')&&!['/pwa.js','/manifest.webmanifest'].includes(s)).map(s=>s.slice(1));
runtime.push('index.html');
const prefix='/laborategia/';
async function copy(path){
  let bytes=await get(path);
  if(['.js','.css','.html'].includes(extname(path))&&!path.startsWith('legacy/')){
    let value=bytes.toString();
    // Only prefix runtime paths, never remote endpoints, regular expressions or learner data.
    value=value.replace(/(["'\x60(])\/(?=(?:assets|aditzak|bidea|ui-kit|legacy|fonts|icons)\/|[a-zA-Z0-9-]+\.(?:js|css|svg|ico)\b)/g,'$1'+prefix);
    if(path==='index.html'){
      value=value.replace(/<script[^>]*\/pwa\.js[^>]*><\/script>/,'').replace(/<link[^>]*manifest\.webmanifest[^>]*>/,'');
    }
    value=value.replaceAll('"/?aditzak=', '"/laborategia/?aditzak=');
    if(path==='app.js')value=value.replace('const url="/"+(p.toString()', 'const url="/laborategia/"+(p.toString()');
    if(path==='index.html')value=value.replaceAll('href="/" onclick="event.preventDefault();go(0)"','href="/batu/" aria-label="HitzBira"');
    if(path==='bidea/bidea.js'){
      value=value.replace('const help=()=>S.help==="es";','const help=()=>false;').replace(/<button[^>]*onclick="HBBidea.toggleHelp\(\)"[^>]*>[\s\S]*?<\/button>/g,'');
    }
    bytes=value;
  }
  await put('laborategia/'+path,bytes);
}
const queue=[...runtime];
await Promise.all(Array.from({length:6},async()=>{while(queue.length)await copy(queue.shift())}));
const value=async path=>{
  const raw=await read('dist/laborategia/legacy/'+path+'.js');
  return JSON.parse(raw.slice(raw.indexOf('=')+1).trim().replace(/;$/,''));
};
const cards=(await Promise.all(['bank05','bank06','bank07','bank08'].map(value))).flatMap(d=>d.cards);
const decl=(await value('decl')).models;
assert.equal(cards.length,128);assert.equal(decl.length,60);
const aux=runtime.filter(f=>f.startsWith('aditzak/data/')&&f.endsWith('.json'));
let forms=0,examples=0;
for(const f of aux){
 const data=JSON.parse(await read('dist/laborategia/'+f));
 for(const {payload:p} of data){if(p.form)forms++;if((p.example||p.funExample||'').includes('___'))examples++;}
}
await put('batu/banks.json',JSON.stringify({cards,decl,forms,examples}));
console.log('BATU runtime',rev,runtime.length,'files,',cards.length,'grammar,',forms,'forms,',examples,'examples.');
if(existsSync('batu/check.cjs'))execFileSync('node',['batu/check.cjs'],{stdio:'inherit'});
if(existsSync('batu/browser.mjs')&&process.env.VERCEL_ENV==='preview'){
  await import('./browser.mjs');
}
