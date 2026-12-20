'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=['istorioak/ikastaroa.js','batu/content.js','batu/gasteiz.js','batu/azterketak.js','batu/engine.js','batu/ikasgaiak.js','batu/gramatika.js'].map(x=>fs.readFileSync(x,'utf8')).join('\n');
const {createHBGrammar,HBGramatika,Getaria,Gasteiz,Saiakerak,Batu:b,BatuData:d}=vm.runInNewContext(script+'\n;({createHBGrammar,HBGramatika,Getaria,Gasteiz,Saiakerak,Batu,BatuData})',{document:{addEventListener(){}}});
new vm.Script(fs.readFileSync('batu/app.js','utf8'));
const bank=JSON.parse(fs.readFileSync('dist/batu/banks.json','utf8'));
assert.equal(Getaria.length,6);assert.equal(d.media.length,13);
const slugs=new Set();
function check(q){
 assert(q.prompt&&q.answer&&q.id);assert(b.match(q,q.answer));assert(!b.match(q,''));
 if(q.options){
   assert.equal(q.options.filter(x=>b.match(q,x)).length,1,q.id);
   assert.equal(q.options.length,new Set(q.options).size,q.id);
 }
 assert(!slugs.has(q.id),q.id);slugs.add(q.id);
}
assert.equal(Gasteiz.length,24);
for(const org of Object.keys(d.exams)){
 const data=Saiakerak[org];assert.equal(data.length,9);assert.equal(data[8].length,3);
 b.caseItems(org,data).forEach(check);
}
for(const [i,row] of Gasteiz.entries()){
  assert.equal(row.length,8);const scene=b.city(row,i);check(scene.q);
  assert.equal(scene.q.prompt.replace('_____',scene.q.answer),scene.model);
}
const ni=b.decline(bank.decl,'NOREN','*').find(q=>q.prompt.startsWith('ni →'));
assert(b.match(ni,'ene')&&b.match(ni,'nire')&&!b.match(ni,'zure'));
const g=createHBGrammar({B:b,D:d,bank,btn:()=>'',db:{lv:'C1'}});
assert.equal(g.books.length,72);
assert.equal(Object.keys(HBGramatika.references).length,bank.cards.length);
for(const c of bank.cards){
 check(b.grammar(c));const [lv,unit,pg]=HBGramatika.references[c.id];
 assert(d.levels.includes(lv)&&+unit[0]>0&&+unit[0]<=8&&pg>0,c.id)
}
for(const lv of d.levels){
 const track=g.track(lv);assert.equal(track.length,12);assert.equal(g.queue(lv).id,track[0].id);
 for(const r of track){
  assert(r.subject>=1&&r.subject<=8&&r.page>0&&r.task&&r.note&&r.desc,r.id);
  assert.equal(r.a.split('*').length,3);assert.equal(r.b.split('*').length,3);
  const scene=g.variants(r);assert.equal(scene.length,3);assert.equal(new Set(scene.map(x=>x.prompt)).size,3);
  assert(!scene.some(x=>x.answer.includes('*')));
  for(const item of scene){
    check(item);assert(item.context&&item.specific.length===3&&item.lesson===r.id);
    for(const option of item.options)assert(item.specific.some(([k,v])=>k===option&&v.includes(item.answer)),r.id);
  }
  const items=g.questions(r);assert.equal(items.length,2);
  for(const item of items){check(item);assert(item.prompt.includes('_____'),r.id);assert.equal(item.lesson,r.id)}
 }
}
console.log('BATU_GRAMMAR',g.books.length,'lessons,',bank.cards.length,'cards, 360 new exercises, including 216 contextual choices OK');
for(const [i] of Getaria.entries())for(const [l] of d.levels.entries())b.story(i,l,Getaria).forEach(check);
for(const q of b.decline(bank.decl,'*','*'))check(q);
for(const f of fs.readdirSync('dist/laborategia/aditzak/data').filter(f=>f.endsWith('.json'))){
 const rows=JSON.parse(fs.readFileSync('dist/laborategia/aditzak/data/'+f,'utf8'));
 const qs=b.verbs(rows);assert(qs.length>0,f);
 for(const q of qs)check(q);
}
const mem={stats:{},reviews:{}},q=b.story(0,0,Getaria)[1];
b.record(mem,q,false,80);assert.equal(mem.reviews[q.id].due,80);
b.record(mem,q,true,80);assert.equal(mem.reviews[q.id].due,81);
b.record(mem,q,true,81);assert.equal(mem.reviews[q.id].due,84);
assert.notEqual(b.again(q).prompt,q.prompt);
assert(b.match(b.again(q),q.answer));assert(!b.match(b.again(q),'laguna'));
console.log('BATU_TESTS',slugs.size,'unique tasks; six levels and spaced retrieval ok');
