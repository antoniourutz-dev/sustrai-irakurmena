// Run against an ephemeral local server in a preview build only. No account or real learner data.
import {createServer} from 'node:http';
import fs from 'node:fs/promises';
import {join,resolve,extname} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const temp=await fs.mkdtemp(join(tmpdir(),'batu-test-'));
execFileSync('npm',['install','--prefix',temp,'--ignore-scripts','--no-fund','--no-audit','--silent','@sparticuz/chromium@133.0.0','playwright-core@1.50.1'],{timeout:100000,stdio:'inherit'});
const mod=createRequire(join(temp,'check.cjs'));
const {chromium}=mod('playwright-core'),bin=mod('@sparticuz/chromium');
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff'};
const server=createServer(async (req,res)=>{
 const rel=new URL(req.url,'http://localhost').pathname;
 const path=join(resolve('dist'),rel.endsWith('/')?rel+'index.html':rel);
 try{if(!path.startsWith(resolve('dist')+'/'))throw Error();const data=await fs.readFile(path);res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream'});res.end(data)}catch{res.writeHead(404);res.end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const audioChecks=Promise.all([...new Set((await fs.readFile('batu/content.js','utf8')).match(/https:[^"]*?\.mp3/g))].map(async url=>{
 for(let attempt=0;attempt<2;attempt++)try{const r=await fetch(url,{headers:{Range:'bytes=0-2047'},signal:AbortSignal.timeout(12000)});const type=r.headers.get('content-type');await r.body?.cancel();return r.ok&&/audio|octet/.test(type)?true:[url.split('/').pop(),r.status,type]}catch(e){if(attempt)return [url.split('/').pop(),e.message]}
}));
const browser=await chromium.launch({executablePath:await bin.executablePath(),args:[...bin.args,'--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'],headless:true});
try{
 const ctx=await browser.newContext({serviceWorkers:'block'}),p=await ctx.newPage();
 p.setDefaultTimeout(7500);
 const errors=[];
 p.on('pageerror',err=>errors.push(err.stack?.slice(0,300)||err.message));
 p.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)errors.push(r.status()+' '+r.url().slice(origin.length))});
 await p.route('**/*',route=>{
   const url=route.request().url();
   return url.startsWith(origin)||url.startsWith('https://cdn.jsdelivr.net/')||url.startsWith('https://awdajwrzxceqazmaorxc.supabase.co/rest/')?route.continue():route.abort();
 });
 const click=async(a,n=0)=>p.locator('[data-act="'+a+'"]').nth(n).click();
 const at=async(r,selector)=>{await p.goto(origin+'/batu/#'+r,{waitUntil:'domcontentloaded'});await p.locator(selector).first().waitFor()};
 const sized=async()=>{const info=await p.evaluate(()=>[location.hash,innerWidth,document.documentElement.scrollWidth]);assert(info[1]>=info[2]-1,info.join(' '))};
 for(const w of [390,820,1440,350]){
   await p.setViewportSize({width:w,height:w===1440?950:844});
   await at('home','.hero');await p.evaluate(()=>document.fonts.ready);await sized();
   console.log('BATU_SCREEN',w,await p.locator('.hero').boundingBox());
   for(const [h,s] of [['practice','.resource'],['city','[data-act=cityLevel]'],['lab','#sys'],['listen','.feature'],['exam','.exams'],['notes','.stat'],['path','.tile']]){await at(h,s);await sized()}
 }
 await p.setViewportSize({width:390,height:844});
 await at('home','.hero');
 assert.equal(await p.locator('html').getAttribute('lang'),'eu');
 assert.equal(await p.locator('[data-act=language]').count(),0);
 await click('levels');await click('level',0);await p.locator('.hero').waitFor();
 await p.locator('.hero .primary').click();
 await click('gloss');await click('word');await click('close');
 await click('skip');await click('next');await click('branch');await click('pick');await click('next');
 await p.locator('#draft').fill('Kaixo, Ane! Zurea da gutuna?');
 await click('compare');await click('complete');await p.locator('.quote').waitFor();
 await at('review','.answers');await click('pick');await click('next');
 await at('talk','#draft');await click('record');await p.locator('#record.hot').waitFor();
 await p.waitForTimeout(500);await click('record');await p.locator('#playback audio').waitFor();
 assert(await p.locator('#playback audio').evaluate(a=>a.src.startsWith('blob:')));console.log('BATU_RECORDER browser synthetic microphone OK');
 await p.locator('#draft').fill('Kafea');await click('compare');await p.locator('#reply .reply').waitFor();
 await p.locator('#draft').fill('Ura');await p.reload();await p.locator('#reply .reply').waitFor();assert.equal(await p.locator('#draft').inputValue(),'Ura');await click('compare');await click('complete');
 await at('scene/16','.option');await click('pick');await click('next');await click('reveal');await sized();
 const piece=async i=>p.locator('[data-act=chunk][data-val="'+i+'"]').click();
 const ids=Array.from({length:await p.locator('[data-act=chunk]').count()},(_,i)=>i);
 assert(ids.length>2);for (const i of ids.slice().reverse())await piece(i);
 await click('checkOrder');await p.locator('#diff b').waitFor();
 for (const i of ids)await piece(i);
 await click('checkOrder');await click('citySay');await p.locator('#draft').fill('Ez dakigu benetan.');await click('compare');
 await p.reload();await p.locator('#reply .reply').waitFor();await p.locator('#draft').fill('Argazkia ez da nahikoa.');await click('compare');await click('complete');
 await p.locator('a[href="#scene/17"]').waitFor();await at('city','progress');assert.equal(await p.locator('progress').getAttribute('value'),'1');
 console.log('BATU_GASTEIZ C1 reconstruction, feedback, resume and next scene OK');
 await at('life','#sms');await click('life');await p.locator('#draft').waitFor();
 await at('custom','#theme');await click('custom');await click('pick');await click('next');
 await at('lab','#sys');await click('verb');await p.locator('#typed').fill('naiz');await p.locator('#fill button').click();
 await at('lib','#finder');await p.locator('#finder').fill('nahiz eta');await p.locator('.sheet summary').first().click();await p.locator('.sheet[open] [data-act=ruletry]').first().scrollIntoViewIfNeeded();await click('ruletry');await click('pick');await click('next');
 await at('exam','#catalogDetails');await p.locator('#catalogDetails summary').click();await p.locator('#officialList:not(:empty)').waitFor();
 await p.waitForFunction(()=>document.querySelector('#officialList')?.textContent!=='…',null,{timeout:10000}).catch(()=>{});
 console.log('BATU_LEXIKOA guest public tasks',await p.locator('#officialList a').count());
 await click('org',1);await p.waitForURL('**/#exam/IVAP');await p.locator('.integrated h2').filter({hasText:'Aretorik gabe'}).waitFor();await p.locator('#catalogDetails summary').click();await p.waitForFunction(()=>document.querySelector('#officialList')?.textContent!=='…',null,{timeout:10000}).catch(()=>{});
 console.log('BATU_LEXIKOA IVAP',await p.locator('#officialList a').count());
 await click('org',2);await p.locator('.integrated h2').filter({hasText:'Oinezkoen kalea'}).waitFor();await click('goal');await click('runCase');
 for(let i=0;i<3;i++)await click('pick');
 await click('extend');assert(!(await p.locator('#record').isVisible()));
 await p.locator('#draft').fill('Neurria egokia izan daiteke, baina zamalanak ere beharrezkoak dira.');await click('compare');await click('complete');await p.locator('[data-act=caseNext]').waitFor();
 await p.reload();await at('home','a[href="#case/EGA"]');await p.locator('a[href="#case/EGA"]').click();await p.locator('#stimulus').filter({hasText:'zamalanak ere'}).waitFor();
 await p.locator('#draft').fill('Ordutegi mugatua proposatuko nuke.');await click('compare');await p.locator('#reply .reply').waitFor();
 await p.locator('#draft').fill('Sarbidea bermatu behar da.');await click('compare');await click('complete');
 await p.locator('a[href="#review"]').first().waitFor();console.log('BATU_EGA read, draft, resume, oral exchange and self-review OK');
 await p.reload();await p.locator('.integrated').waitFor();assert.equal(await p.locator('.integrated progress').getAttribute('value'),'3');await click('examQuiz');for(let i=0;i<10;i++)await click('pick');await p.locator('.reviewline').first().waitFor();
 await at('audio/0','#track');await at('notes','.stat');
 assert((await p.locator('details').count())>=3);
 await at('write','#draft');for(let i=0;i<15;i++){await p.locator('#draft').fill('Gorde nire testua '+i);await click('copyDraft')}
 await p.reload();await at('notes','.stat');assert((await p.locator('details').filter({hasText:'Gorde nire testua'}).count())===15);console.log('BATU_NOTEBOOK older drafts retained');
 await p.goto(origin+'/laborategia/?atala=bidea',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!!window.HBData&&!!window.go,null,{timeout:8500});
 assert(p.url().includes('/laborategia/'));assert.equal(await p.locator('.hb-brand-link').first().getAttribute('href'),'/batu/');
 assert(!(await p.locator('#app').innerText()).includes('Ayuda en castellano'));
 const audio=await audioChecks;console.log('BATU_MEDIA',audio.filter(x=>x===true).length,audio.filter(x=>x!==true));
 console.log('BATU_BIRA',await p.locator('#app').innerText().then(s=>s.slice(0,70)));
 console.log('BATU_BROWSER',errors.length,errors.slice(0,8));assert.equal(errors.length,0);
} finally {await browser.close();server.close()}
