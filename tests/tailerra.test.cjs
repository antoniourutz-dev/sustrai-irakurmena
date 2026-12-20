'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const T=require('../idazlanak/tailerra/document.js'),F=require('../baliabideak/formak.js'),M=require('../ikasi/model.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('Both public verb snapshots match the 1.2 release in Supabase',()=>{
 const groups=[['laguntzaileak',1867,'223c70861a4e6e934a67465550a64680'],['trinkoak',144,'f05f0eb5d1685082aada3c986a4b34b1']];
 for(const [name,count,digest] of groups){
   const all=JSON.parse(read('baliabideak/'+name+'.json')).map(F.decode);
   assert.equal(all.length,count);assert.equal(new Set(all.map(x=>x.id)).size,count);
   const payload=all.map(x=>x.id+'='+x.form).sort((a,b)=>a.split('=')[0]<b.split('=')[0]?-1:1).join('\n');
   assert.equal(require('node:crypto').createHash('md5').update(payload).digest('hex'),digest);
   for(const x of all){
     assert.ok(x.group&&F.modes[x.mode]);assert.equal(x.names.length,x.roles.length);
     assert.ok(F.matches(x,x.form));assert.ok(F.accepts(x,' '+x.form.toUpperCase()+' '));
   }
   if(name==='laguntzaileak'){
     assert.equal(new Set(all.map(r=>r.group+'-'+r.mode)).size,44);
     assert.deepEqual(all.find(r=>r.form==='dizkizut').roles,['haiek','zuri','nik']);
   }else assert.equal(new Set(all.map(r=>r.group)).size,8);
 }
});
test('Synthetic Hegaluzea fixture, excludes instructions, numbers, notes and lone percent sign',()=>{
 const expected=[15,27,27,27,9];
 const body=expected.map(n=>'euskara '.repeat(n)+' % ('+n+')').join('\n');
 const d=T.parse('ZIENTZIA · Hegaluzea\nIkaslea 105 hitz 2026-11-20\nEnuntziatua\n'+body+'\n(90)\nESKEMA\nEz zenbatu');
 assert.deepEqual(T.paragraphs(d.body),expected);
 assert.equal(T.words(d.body),105);assert.equal(d.notes,'Ez zenbatu');assert.equal(d.prompt,'Enuntziatua');
 assert.equal(T.words('etxe-orratza, % 10, euskara·batua!'),3);
});
test('Letter template with title after the prompt and anchored sign-off only',()=>{
 const d=T.parse('Argibideak\nGutun formala\nIkaslea 137 hitz 2026-12-08\nAgur esan nion atzo.\nAdeitasunez.\nIgorra Lanbroa');
 assert.equal(d.prompt,'Argibideak');assert.equal(d.signature,'Adeitasunez. Igorra Lanbroa');
 assert.equal(d.title,'Gutun formala');assert.equal(d.body,'Agur esan nion atzo.');
 assert.equal(T.parse('Egun on\nIker Arana').signature,'');
});
test('Annotations survive Unicode, never overlap or overwrite the original',()=>{
 const body='📚 Testua da\nBeste bat';
 const m=T.mark(body,2,10,[]);
 assert.deepEqual(m,{start:2,end:8,quote:'Testua'});
 assert.equal(T.mark(body,4,8,[m]),null);assert.equal(T.mark(body,1,16,[]),null);
 assert.equal(T.segments({body,marks:[m]}).map(x=>x.text).join(''),body);
});
test('Ten categories include all reviewed links and one practice for each remaining category',()=>{
 const bank=vm.runInNewContext(read('idazlanak/tailerra/bank.js')+'\nHBTailBank');
 assert.equal(new Set(bank.map(r=>r.code)).size,10);
 assert.equal(bank.flatMap(r=>r.items).length,28);
 for(const r of bank)for(const exercise of r.items)assert.ok(exercise.length===4&&exercise.every(Boolean));
});
test('Plan stores results without copying texts. Both practice tools are launchable',()=>{
 const p=M.load(null);assert.ok(M.href('forms',p).includes('/baliabideak/'));
 assert.ok(M.href('rewrite',p).includes('/idazlanak/tailerra/'));
 for(const key of ['forms','rewrite']){
   assert.equal(M.record(p,key,{total:5,correct:4,body:'private text'}),true);
   assert.equal(M.record(p,key),false);
 }
 assert.ok(!JSON.stringify(p).includes('private text'));
});
test('PWA caches both independent workspaces and the whole offline verb collection',()=>{
 const sw=read('sw.js');
 for(const f of ['baliabideak/laguntzaileak.json','baliabideak/trinkoak.json','baliabideak/app.js','baliabideak/formak.js','idazlanak/tailerra/document.js','idazlanak/tailerra/app.js','idazlanak/tailerra/bank.js','ikasi/bat.css'])assert.ok(sw.includes('/'+f));
});
test('Each page exposes the controls required by its controller',()=>{
 for(const [path,script,controls] of [
   ['idazlanak','app',['twCopy','draft','copyDraft','downloadDraft']],
   ['idazlanak','review',['reviewDraft']],
   ['admin','admin',['twRole','userActive']],
   ['idazlanak/tailerra','app',['twView','twApp','twAccess','twTabs','twNotice']],
   ['baliabideak','app',['vfTools','vfCount','vfDetail','vfBody','vfFilters','vfActions','vfQuery']]
 ]){
   const html=read(path+'/index.html'),js=read(path+'/'+script+'.js');
   for(const id of controls){
     assert.ok(html.includes('id="'+id+'"'),path+' missing '+id);
     assert.ok(js.includes("$('"+id+"')"),path+' handler missing '+id);
   }
 }
});
