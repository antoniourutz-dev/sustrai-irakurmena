'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=['istorioak/ikastaroa.js','batu/content.js','batu/gasteiz.js','batu/azterketak.js','batu/engine.js','batu/ikasgaiak.js','batu/gaiak.js','batu/paradigmak.js','batu/gramategia.js','batu/azpiatalak.js','batu/hariak.js','batu/ariketak.js','batu/sakondu.js','batu/gramatika.js'].map(x=>fs.readFileSync(x,'utf8')).join('\n');
const {HBParadigmak,HBEgoerak,createHBGrammar,HBGramatika,Getaria,Gasteiz,Saiakerak,Batu:b,BatuData:d}=vm.runInNewContext(script+'\n;({HBParadigmak,HBEgoerak,createHBGrammar,HBGramatika,Getaria,Gasteiz,Saiakerak,Batu,BatuData})',{document:{addEventListener(){}}});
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
{
 const s=g.sakon;
{
 const h=s.hari;
 assert.equal(h.rows.length,534);
 for(const key of ['ref','id','title','prompt'])assert.equal(new Set(h.rows.map(t=>t[key])).size,534,key);
 assert.equal(new Set(h.rows.map(t=>t.num+'-'+t.group)).size,130);
 for(const [i,n] of [69,84,66,59,75,65,65,51].entries()){
   const book=h.books[i];assert.equal(book.num,13+i);assert.equal(book.list.length,n);
   assert.equal(book.story.n,book.num);assert.equal(book.story.criteria.length,3);
   assert(book.story.model.length>110&&book.story.second.length>110&&book.story.reply&&book.story.checks);
   assert.equal(new Set(book.story.refs).size,3);
   for(const k of book.story.refs)assert(book.list[k-1]);
   assert.equal(book.topics.length,s.volumes[i].items.length);
   for(const [j,t] of book.list.entries()){
     assert.equal(t.ref,book.num+'.'+(j+1));assert(t.topic&&t.guide&&t.why.length>=15,t.ref);
     const q=h.task(t);check(q);assert(q.why.includes(t.why)&&q.context.includes(t.topic));
     assert(!q.prompt.includes('[')&&!q.prompt.includes(']'),t.ref);
     assert(t.type==='open'?q.self&&!q.options&&!q.prompt.includes(q.answer):q.prompt.includes('_____'),t.ref);
     if(q.options)assert.equal(q.options.length,2);
     if(t.type==='write')assert(q.help&&q.modelOnly)
   }
 }
 assert.equal(h.rows.filter(t=>t.type==='pick').length,296);
 assert.equal(h.rows.filter(t=>t.type==='write').length,205);
 assert.equal(h.rows.filter(t=>t.type==='open').length,33);
 assert(h.task(h.books[4].list[71]).context.includes('ordezko'));
 assert(h.task(h.books[7].list[3]).context.includes('gakoak'));
 assert(h.task(h.books[2].list[43]).self);
 const sample=h.task(h.rows[4]);h.record(sample,false);
 assert.equal(h.series(h.rows)[0].id,sample.id);
 assert.equal(h.series(h.rows).length,5);
 assert.equal(h.rewrites.length,114);
 assert.equal(new Set(h.rewrites.map(t=>t.prompt)).size,114);
 for(const t of h.rewrites){
   const q=h.task(t);check(q);assert(q.self&&q.rewrite&&q.why.includes(q.answer));
   assert(t.why.length>25&&!t.prompt.includes(t.answer)&&t.prompt.length>22,t.ref);
   assert(h.rows.some(s=>s.id+'b'===t.id&&t.group===s.group),t.id)
 }
 console.log('BATU_HARIAK 534 original tasks, 114 full rewrites, 130 groups, 8 book indexes and 8 two-turn cases OK');
}

 assert.equal(s.rows.length,613);
 for(const key of ['unit','title','desc','sample','pair'])assert.equal(new Set(s.rows.map(x=>x[key])).size,s.rows.length,key);
 for(const r of s.rows){
  assert(d.levels.includes(r.level)&&Number.isInteger(r.page)&&r.page>0&&r.unit.startsWith(r.parent+'.'),r.unit);
  assert.equal(g.locate(r.unit)[0].id,r.id,r.unit);
  assert(g.lab.rows.some(x=>x.unit===r.parent));
  const [a,c]=g.questions(r);check(a);check(c);
  assert.equal(a.prompt.replace('_____',a.answer),r.sample);
  assert(c.prompt.endsWith(r.pair.replace(c.answer,'_____'))||c.prompt.split('\n').pop().replace('_____',c.answer)===r.pair);
  assert.equal(c.literal,true);assert(!b.match(c,c.answer+'!'));
  assert(!/[\[\]~]/.test(r.sample+r.pair));
 }
 assert.equal(s.volumes.length,8);
 assert.equal(s.volumes.flatMap(v=>v.items).length,130);
 for(const v of s.volumes){
  assert(v.lead&&v.model&&v.criteria.length===3&&v.items.length);
  for(const w of v.items){
    const t=s.task(w),rewrite=s.transform(w);check(t);check(rewrite);
    assert(rewrite.context&&rewrite.prompt.includes('_____')&&rewrite.why.includes(rewrite.answer)&&rewrite.lesson===t.lesson&&rewrite.extension&&t.extension,w.id);
    assert(Number(w.page)>0&&w.why&&[...s.rows,...g.lab.rows].some(x=>x.id===t.lesson&&x.unit===w.unit),w.id)
  }
 }
 console.log('BATU_AZPI 613 sections, 1226 drills, 260 contextual exercises and 8 workshops OK');
}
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
{
 const {lab}=g,units=new Set(lab.rows.map(r=>r.id));
 assert.equal(g.locate('3.2.9.4')[0].unit,'3.2.9');
 assert.equal(g.locate('3.2.9')[0].kind,4);
 assert.equal(units.size,303);assert.equal(lab.families.length,40);
 for(const r of lab.rows){
  assert(d.levels.includes(r.level)&&Number.isInteger(r.page)&&r.page>0&&r.why&&r.near&&r.formal&&r.note,r.id);
  check(lab.question(r));check(lab.transfer(r));assert.notEqual(r.slot,r.second);assert(r.pair&&r.tip);
  assert.notEqual(lab.question(r).prompt,lab.transfer(r).prompt);
 }
 for(const f of lab.families)check(lab.repair(f));
 let n=0;
 for(const m of HBParadigmak.modes){
  for(const v of HBParadigmak.indices(m)){
   const q=HBParadigmak.drill(b,m,v),z=HBParadigmak.result(m,v);
   assert.equal(q.prompt.replace('_____',q.answer),z.line);
   assert(!z.line.includes('undefined'));assert(q.options.length>=2&&units.has(q.lesson),q.id);check(q);n++;
  }
 }
 assert.equal(n,118);assert.equal(HBEgoerak.length,4);
 for(const e of HBEgoerak){
  const pool=lab.examSet(e);assert.equal(pool.length,6);
  for(const q of pool){assert(units.has(q.lesson));check(q)}
  assert.equal(e.tasks.length,2);
  for(const a of e.tasks)assert(a.criteria.length===3&&a.checks&&a.model&&a.text);
 }
 console.log('BATU_SAKONDU 303 topics, 606 contexts, 40 contrasts, 118 paradigm states, 24 exam items and 8 productions OK');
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
