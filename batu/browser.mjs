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
 for(const w of [390,820,944,1112,1440,350]){
   await p.setViewportSize({width:w,height:w===1440?950:844});
   await at('home','.hero');await p.evaluate(()=>document.fonts.ready);await sized();
   console.log('BATU_SCREEN',w,await p.locator('.hero').boundingBox());
   for(const [h,s] of [['lib','.g-open'],['sakon','.sk-card'],['koadernoak','.sk-cover'],['ariketak','.h-band'],['ariketak/17','.h-item'],['irakaslea/14.34b','#yrPanel article'],['koadernoak/18','.sk-line'],['fitxa/sakon-6.3.8.2','.sk-view'],['bizi/nori','#mStage'],['atal','.m-index'],['atal/4.11','.m-list'],['fitxa/argi-4.11.3','#mReg'],['erronka/EGA','.m-focus'],['fitxa/kontzesioa-c1','.g-drill'],['practice','.resource'],['city','[data-act=cityLevel]'],['lab','#sys'],['listen','.feature'],['exam','.exams'],['notes','.stat'],['path','.tile']]){await at(h,s);await sized()}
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
 await at('lib','#finder');await p.locator('[data-act=gLv][data-val=C1]').click();assert.equal(await p.locator('.g-row').count(),12);
 await p.locator('#finder').fill('nahiz eta');await p.locator('.g-row[href="#fitxa/kontzesioa-c1"]').first().click();
 await click('gPin');await click('gSwitch',1);
 assert((await p.locator('#gLine').innerText()).includes('kostuak gora egin du'));
 await click('gCompare');assert.equal(await p.locator('#gAllLines p:visible').count(),3);await sized();
 await click('gVariants');
 for(let i=0;i<3;i++){await click('pick');await p.locator('#response .response p').waitFor();await sized();await click('next')}
 await p.locator('[data-act=extend]').waitFor();await p.locator('a[href="#fitxa/kontzesioa-c1"]').first().click();await p.locator('.g-drill').waitFor();
 await p.locator('[data-act=gAnswer][data-val="arren"]').click();await click('gRecall');
 await p.locator('#typed').fill('egin egingo dugu');await p.locator('#fill button').click();await click('next');
 await p.locator('[data-act=extend]').waitFor();await at('lib','#finder');await click('gTab',3);
 await p.locator('.g-row[href="#fitxa/kontzesioa-c1"]').waitFor();await click('gTab',1);assert.equal(await p.locator('.g-shelf').count(),8);await click('gTab',2);
 await p.waitForFunction(()=>parseInt(document.querySelector('.g-crumb span')?.innerText)>503,null,{timeout:8500}).catch(()=>{});
 const total=await p.locator('.g-crumb span').innerText();console.log('BATU_GRAMMAR index',total);
 if(await p.locator('.g-wrap').count()&&parseInt(total)>503){
   await at('fitxa/ed-b2_kontzesiboak_nahiz_arren_bada_ere','.g-moretext');
   console.log('BATU_GRAMMAR B2 sections',await p.locator('.g-moretext').count(),'examples',await p.locator('.g-ex').count());await sized();
 }
 await at('lib','#finder');await click('gTab');await p.locator('[data-act=gLv][data-val=C1]').click();
 assert.equal(await p.locator('.g-crumb progress').getAttribute('value'),'1');
 await p.reload();await p.locator('#finder').waitFor();await p.locator('[data-act=gLv][data-val=C1]').click();
 assert.equal(await p.locator('.g-crumb progress').getAttribute('value'),'1');
 await click('gTab',3);await p.locator('.g-row[href="#fitxa/kontzesioa-c1"]').click();await click('gOwn');await p.locator('#draft').fill('Nahiz eta diru gutxi izan, auzoko parkea berrituko dugu.');
 await click('compare');await click('complete');await p.locator('a[href="#fitxa/kontzesioa-c1"]').first().click();await p.locator('.g-drill').waitFor();
 console.log('BATU_GRAMMAR path, subject, search, save, comparison, quiz, recall, progress after reload and transfer OK');
 await at('lib/B2','#mSmall');
 const mini=await p.locator('#mSmall').innerText();await click('mShift');assert.notEqual(mini,await p.locator('#mSmall').innerText());
 await at('bizi/igorri','#mStage');
 const axis=async(j,v)=>p.locator('[data-act=mAxis][data-val="'+j+':'+v+'"]').click();
 await axis(0,0);await axis(1,0);await axis(2,0);await axis(3,0);
 assert.equal(await p.locator('#mStage mark').innerText(),'diot');await axis(2,1);
 assert.equal(await p.locator('#mStage mark').innerText(),'dizkiot');await click('mSwap');assert.equal(await p.locator('#mStage mark').innerText(),'diot');
 await click('mExpand');await sized();assert.equal(await p.locator('.m-table td').count(),16);
 await p.locator('[data-act=mCell][data-val="1111"]').click();assert.equal(await p.locator('#mStage mark').innerText(),'genizkien');
 await click('mDrill');await click('pick');await p.locator('#response .response p').waitFor();
 await at('bizi/hika','#mStage');await axis(0,3);await axis(1,2);assert.equal(await p.locator('#mStage mark').innerText(),'zionat');
 await at('atal','.m-section');assert.equal(await p.locator('.m-section').count(),40);
 await p.locator('a[href="#atal/3.2"]').click();await p.locator('.m-unit').first().waitFor();assert.equal(await p.locator('.m-unit').count(),22);
 await p.locator('a[href="#atal/3.2~A1"]').click();await p.waitForURL('**/#atal/3.2~A1');
 await p.locator('.m-unit[href="#fitxa/argi-3.2.9"]').click();
 await click('mReg',1);await click('mPair');assert.equal(await p.locator('.m-compare p').count(),2);await sized();
 await click('mPick');await p.locator('#mFeed strong').waitFor();assert.equal(await p.locator('[data-act=mPick]:disabled').count(),2);
 const right=await p.locator('[data-act=mPick].g-correct').getAttribute('data-val');
 await click('mSecond');assert.equal(await p.locator('#mWhy').getAttribute('open'),null);await click('mPick');
 await p.locator('#mFeed strong').waitFor();const again=await p.locator('[data-act=mPick].g-correct').getAttribute('data-val');
 assert.notEqual(right,again);await click('mRecall');
 for(const answer of [right,again]){await p.locator('#typed').fill(answer);await p.locator('#fill button').click();await click('next')}
 await p.locator('[data-act=extend]').waitFor();
 await p.reload();await at('atal/3.2~A1','.m-track');assert(+await p.locator('.m-track progress').getAttribute('value')>=1);
 await click('mBlock');await p.locator('.option').first().waitFor();
 await at('fitxa/argi-8.2','#mExercise');assert.equal(await p.locator('[data-act=gOrigin]').count(),0);await p.locator('[data-act=mPick][data-val="Hamar eta erdietan"]').click();
 await p.locator('[data-act=mPick].g-miss').waitFor();
 await at('atal/8.2','.m-due');await click('mReview');await p.locator('.option').filter({hasText:'Hamar eta erdiak'}).click();await click('next');
 await p.locator('[data-act=extend]').waitFor();await click('extend');await p.locator('#mExercise').waitFor();
 await at('erronka/EOI','.m-focus');await click('mTest');for(let i=0;i<6;i++)await click('pick');
 await p.locator('.reviewline').first().waitFor();assert.equal(await p.locator('.reviewline a').count(),6);
 await click('extend');await p.locator('#draft').fill('Asteazkenean seietan hasiko da tailerra.');await click('compare');
 assert.equal(await p.locator('#check .check').count(),3);await sized();
 await at('erronka/IVAP','.m-focus');await click('mTask',1);await p.locator('#record').waitFor();
 console.log('BATU_SAKONDU interactive paradigms, swap, table, recall, progress, timed mediation and oral task OK');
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
 await p.locator('a[href="#lib/gordeta"]').click();await p.locator('.g-row[href="#fitxa/kontzesioa-c1"]').waitFor();await at('notes','.stat');
 assert((await p.locator('details').count())>=3);
 await at('write','#draft');for(let i=0;i<15;i++){await p.locator('#draft').fill('Gorde nire testua '+i);await click('copyDraft')}
 await p.reload();await at('notes','.stat');assert((await p.locator('details').filter({hasText:'Gorde nire testua'}).count())===15);console.log('BATU_NOTEBOOK older drafts retained');
 await at('sakon','.sk-card');await p.locator('#skQuery').fill('6.3.8.2');
 assert.equal(await p.locator('.sk-card').count(),1);await p.locator('.sk-card').click();await p.locator('.sk-view').waitFor();
 assert.equal(await p.locator('.sk-example mark').count(),2);await click('sBuild');
 await p.locator('.sk-bank button').first().click();assert.equal(await p.locator('.sk-output button').count(),1);
 await p.locator('.sk-output button').first().click();assert.equal(await p.locator('.sk-output button').count(),0);
 await click('sReveal');await sized();await click('sClose');
 await click('sStart');await p.locator('.option').filter({hasText:'dagoen'}).click();await click('next');
 await p.locator('#typed').fill('Nahiz eta');await p.locator('#fill button').click();await click('next');
 await p.locator('[data-act=extend]').waitFor();await p.reload();await p.locator('.sk-kicker').filter({hasText:'Biak eginda'}).waitFor();
 await at('koadernoak/18','.sk-line');await click('sOne');await p.locator('.option').filter({hasText:'ere ez'}).click();await click('next');
 await p.locator('#typed').fill('ere ez');await p.locator('#fill button').click();await click('next');
 await p.locator('[data-act=extend]').waitFor();await p.reload();await p.locator('.sk-line .sk-row').first().filter({hasText:'2/2'}).waitFor();
 await click('sTransform');await p.locator('#typed').waitFor();await sized();
 await at('koadernoak/20','.sk-line');await click('sMission');await p.locator('#draft').waitFor();await sized();
 await at('koadernoak/17','.sk-line');await click('sSpeak');await p.locator('#record').waitFor();await sized();

 await at('koadernoak','.h-door');await p.locator('.h-door a').click();
 await p.locator('.h-band').first().waitFor();assert.equal(await p.locator('.h-pair').count(),8);
 await at('ariketak/13','.h-item');await p.locator('#hSearch').fill('13.1');
 assert.equal(await p.locator('.h-item').count(),1);await p.locator('.h-item').click();
 await p.locator('.option').filter({hasText:'ginen'}).click();await click('next');
 await p.locator('[data-act=retry]').waitFor();await click('retry');
 await p.locator('.option').filter({hasText:'genuen'}).click();
 await p.locator('a[href="#ariketak/13-1"]').waitFor();await click('next');
 await p.locator('[data-act=extend]').waitFor();
 await at('ariketak/15.44','textarea#typed');await sized();
 await p.locator('#typed').fill('Ados nago, kalea seguruagoa izango baita. NIRE-IRITZIA');
 await p.locator('#fill button').click();await click('hRead');await p.locator('#hReflect strong').waitFor();
 await click('next');await at('ariketak/15','.h-item');await p.reload();
 await p.locator('a.h-ok[href="#ariketak/15.44"]').waitFor();
 assert(!(await p.evaluate(()=>JSON.stringify([Object.values(localStorage),Object.values(sessionStorage)]))).includes('NIRE-IRITZIA'));
 await at('ariketak/17.72','.option');await p.locator('.excerpt').filter({hasText:'ordezko'}).waitFor();
 await p.locator('.option').filter({hasText:'tzeak'}).click();await click('next');
 await at('ariketak/20.1','input#typed');await p.locator('#typed').fill('CAB');await p.locator('#fill button').click();await click('next');
 await at('ariketak/20','.h-item');await p.locator('a.h-ok[href="#ariketak/20.1"]').waitFor();
 await p.locator('[data-hari=type]').selectOption('open');assert.equal(await p.locator('.h-item').count(),11);
 await click('hStart');await p.locator('textarea#typed').waitFor();await sized();
 await p.locator('#typed').fill('Beste saio batean berrikusiko dut.');await p.locator('#fill button').click();await click('hLater');
 await p.locator('a.back[href="#ariketak/20"]').click();await p.locator('.h-item').first().waitFor();await p.locator('[data-hari=state]').selectOption('review');assert.equal(await p.locator('.h-due').count(),1);
 await click('hClear');assert.equal(await p.locator('.h-item').count(),51);
 await p.locator('a[href="#ariketak/20-idatziz"]').click();await p.locator('#draft').waitFor();
 assert(!(await p.locator('#record').isVisible()));await p.locator('#draft').fill('Azken autobusa goizegi atera zen.');await click('compare');
 await p.locator('#reply .reply').filter({hasText:'Zazpi'}).waitFor();await p.reload();
 await p.locator('#reply .reply').waitFor();await p.locator('#draft').fill('Proba egin dezagun.');await click('compare');
 await p.locator('#check').waitFor();assert.equal(await p.locator('#check label.check').count(),3);await sized();
 await click('complete');await p.locator('a.back[href="#ariketak/20"]').click();await p.locator('.h-case').waitFor();
 await at('ariketak/17-ahoz','#record');await click('before');await click('compare');await p.locator('#reply .reply').waitFor();
 await click('before');await click('compare');await p.locator('#check').waitFor();await sized();
 await at('ariketak/13-1','.h-item');assert.equal(await p.locator('.h-item').count(),14);await click('hClear');assert.equal(await p.locator('.h-item').count(),69);
 await at('ariketak/14-berri','.h-switch a.primary[href="#ariketak/14-berri"]');await sized();
 assert.equal(await p.locator('.h-item').count(),46);
 await p.locator('#hSearch').fill('14.34');assert.equal(await p.locator('.h-item').count(),1);
 await p.locator('.h-item').click();await p.locator('textarea#typed').fill('Nik Leirek baino orri gutxiago irakurri ditut.');await click('skip');
 assert.equal(await p.locator('#hReflect').count(),0);
 await p.locator('a[href="#ariketak/14.34"]').click();await p.locator('.option').filter({hasText:'gutxiago'}).click();
 await p.locator('a[href="#ariketak/14.34b"]').click();await p.locator('textarea#typed').fill('Nik Leirek baino orri gutxiago irakurri ditut.');
 await p.locator('#fill button').click();await click('hRead');await p.locator('#hReflect strong').waitFor();
 await p.locator('a.back[href="#ariketak/14-berri"]').click();await p.locator('a.h-ok[href="#ariketak/14.34b"]').waitFor();
 await click('hClear');assert.equal(await p.locator('.h-item').count(),46);
 await p.locator('.h-switch a[href="#ariketak/14"]').click();await p.locator('a.h-ok[href="#ariketak/14.34"]').waitFor();
 assert.equal(await p.locator('.h-item').count(),84);
 console.log('BATU_HARIAK_UI navigation, filters, retry, production, two turns, paired rewrites, privacy and saved progress OK');
 await at('irakaslea/17.72','#yrPanel article');await sized();
 assert((await p.locator('#yrPanel article').innerText()).includes('ordezko'));
 assert((await p.locator('#yrStats').innerText()).includes('0 / 916'));
 await p.locator('#yrRate').selectOption('check');await p.locator('#yrNote').fill('Irakaslearen proba <b>Berrikusi</b>');
 await p.reload();await p.locator('#yrNote').waitFor();
 assert.equal(await p.locator('#yrRate').inputValue(),'check');
 assert((await p.locator('#yrNote').inputValue()).includes('<b>Berrikusi</b>'));
 await p.locator('#yrKind').selectOption('rewrite');assert((await p.locator('#yrPos').innerText()).includes('/ 114'));
 await p.locator('#yrBook').selectOption('14');assert((await p.locator('#yrPos').innerText()).includes('/ 46'));
 await p.locator('#yrQ').fill('14.34b');assert((await p.locator('#yrPos').innerText()).includes('1 / 1'));
 await p.locator('#yrRate').selectOption('edit');await p.locator('#yrNote').fill('Adibidea argitu.');
 const downloadEvent=p.waitForEvent('download');await p.locator('#yrExport').click();
 const artifact=await downloadEvent;const reviews=JSON.parse(await fs.readFile(await artifact.path(),'utf8'));
 assert.equal(reviews.entries.length,2);assert.equal(reviews.entries[1].id,'hari.14.34b');
 await p.locator('#yrNote').fill('Bertako oharra');
 await p.locator('#yrFile').setInputFiles({name:'review.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(reviews))});
 await p.locator('#yrNotice').filter({hasText:'mantendu'}).waitFor();assert.equal(await p.locator('#yrNote').inputValue(),'Bertako oharra');
 await p.locator('#yrKind').selectOption('');await p.locator('#yrQ').fill('');await p.locator('#yrBook').selectOption('');
 await p.locator('#yrState').selectOption('flag');assert((await p.locator('#yrPos').innerText()).includes('/ 3'));await p.locator('#yrNext').click();assert((await p.locator('#yrPos').innerText()).includes('2 / 3'));
 console.log('BATU_IRAKASLEA 916 entries, private session, filters and JSON roundtrip OK');
 console.log('BATU_SAKON filter, ordering, recall, progress, workshop, transformations, writing and speaking OK');
 await p.goto(origin+'/laborategia/?atala=bidea',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!!window.HBData&&!!window.go,null,{timeout:8500});
 assert(p.url().includes('/laborategia/'));assert.equal(await p.locator('.hb-brand-link').first().getAttribute('href'),'/batu/');
 assert(!(await p.locator('#app').innerText()).includes('Ayuda en castellano'));
 // Exercise private UI flows with a memory-only dataset in a clean local browser.
 // No credentials, real catalogue contents or external calls are used by this fixture.
 function syntheticContent(){
   const rows=[
     {code:'SAMPLE-01',level:'A2',title:'Parkean',area:'mission',qty:1,body:[['Parkean','Bihar elkartuko gara. Noiz?','Bihar seietan.','Adostu lekua ere.'].join('\n'),[1]]},
     {code:'ENT-01',level:'A2',title:'Parkeko soinua',area:'radio',qty:0,body:{challenge:'Entzun',drive:'test-audio'}}
   ];
   const client={from(table){
     if(table==='hb_batu_practice_eu_v1')return {select:()=>({order:()=>({limit:async()=>({data:rows})}),eq:(_,v)=>({maybeSingle:async()=>({data:rows.find(x=>x.code===v)})})})};
     if(table==='hb_batu_ego_indizea_v1'){
      const subset=unit=>({order:()=>({limit:async()=>({data:[{term:'proba',unit,orria:100}]})})});
      return {select:()=>({ilike:()=>subset('2.4'),eq:(_,v)=>subset(v),like:()=>subset('3.2.9.4')})}
     }
     return {select:()=>({limit:async()=>({data:[]}),order:()=>({limit:async()=>({data:[]})})})};
   }};
   window.SustraiCloud={ready:Promise.resolve(),canSaveStories:()=>true,storage:sessionStorage,flush(){},user:()=>({}),client:()=>client};
 }
 const isolated=await browser.newContext({serviceWorkers:'block'}),sample=await isolated.newPage();
 sample.setDefaultTimeout(5000);sample.on('pageerror',err=>errors.push(err.message));
 await sample.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin!==origin)return route.abort();
   if(url.pathname==='/auth.js')return route.fulfill({contentType:'application/javascript',body:'('+syntheticContent.toString()+')()'});
   return route.continue()
 });
 await sample.goto(origin+'/batu/#course');
 await sample.locator('a[href="#remote/SAMPLE-01"]').click();
 assert.equal(await sample.locator('#stimulus').innerText(),'Adostu lekua ere.');
 await sample.locator('[data-act=missionTrack]').click();await sample.locator('#missionPlayer iframe').waitFor();
 await sample.goto(origin+'/batu/#lib');await sample.locator('#finder').fill('proba');await sample.locator('#gPrivate button').first().click();await sample.locator('dialog[open]').waitFor();
 await sample.locator('dialog[open] [data-act=close]').click();
 await sample.goto(origin+'/batu/#fitxa/argi-3.2.9');await sample.locator('[data-act=gOrigin]').click();
 await sample.locator('#gTerms button').nth(1).waitFor();assert.equal(await sample.locator('#gTerms button').count(),2);
 await sample.locator('#gTerms button').nth(1).click();
 const pane=sample.locator('dialog[open]');await pane.locator('a[href="#fitxa/argi-3.2.9"]').first().waitFor();
 assert((await pane.innerText()).includes('hurbileneko'));
 await pane.locator('[data-act=gResearch]').click();await sample.locator('#draft').fill('Nire auzoan. Beste auzo batera. TESTU-PRIBATUA');
 await sample.locator('[data-act=compare]').click();await sample.locator('[data-act=complete]').click();
 await sample.locator('a[href="#fitxa/argi-3.2.9"]').first().waitFor();
 assert(!(await sample.evaluate(()=>JSON.stringify(Object.values(sessionStorage)))).includes('TESTU-PRIBATUA'));
 console.log('BATU_FIXTURE synthetic private mission, track, lookup, subsection links and temporary practice OK');
 // The single-process preview binary disposes both contexts together in browser.close() below.
 const audio=await audioChecks;console.log('BATU_MEDIA',audio.filter(x=>x===true).length,audio.filter(x=>x!==true));
 console.log('BATU_BIRA',await p.locator('#app').innerText().then(s=>s.slice(0,70)));
 console.log('BATU_BROWSER',errors.length,errors.slice(0,8));assert.equal(errors.length,0);
} finally {await browser.close();server.close()}
