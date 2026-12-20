'use strict';
// A single source of truth for the reading view, both drills, review and the workshops.
function createSakon(env,subjects,norm,fold,lab){
 const {B,D,I,esc,root,show,btn,link,back,db,save,quiz,produce,speak,today}=env;
 const rows=HBSakon.units.map(([unit,parent,page,level,title,desc,a,b],idx)=>{
   const sample=plain(a),pair=plain(b);
   return norm({kind:5,idx,id:'sakon-'+unit,unit,parent,page,level,title,desc,a,b,sample,pair,subject:+unit[0],
    tags:sample+' '+pair+' '+lab.rows.find(x=>x.unit===parent).title});
 });
 function plain(s){return s.replace(/~[^\]]+/,'').replace(/[\[\]]/g,'')}
 const byUnit=new Map([...lab.rows,...rows].map(x=>[x.unit,x]));
 const volumes=HBSakon.volumes.map(([num,lv,theme,title,lead,model,c1,c2,c3,items])=>({
   num,lv,theme,title,lead,model,criteria:[c1,c2,c3],items:items.map(([page,unit,name,sentence,why,instruction,frame,note],i)=>({
    num,page,name,unit,sentence,why,instruction,frame,note,id:'lan.'+num+'.'+(i+1),n:i+1
   }))
 }));
 const all=volumes.flatMap(v=>v.items);
 const data=()=>db.gram;
 const flag=r=>data().steps?.[r.id]||0;
 const done=r=>!!data().done[r.id];
 const step=(w,rewrite)=>!!data().lanak?.[w.id+(rewrite?'.2':'')];
 const good=w=>step(w,false)&&step(w,true);
 const book=n=>volumes.find(v=>v.num===Number(n));
 const hari=createHari(env,volumes,mission,byUnit);
 const see=(r,t,c='back')=>link('#fitxa/'+r.id,esc(t||r.title)+I('arrow',16),c);
 function parse(s){
  const [whole,answer,wrong]=s.match(/\[([^~\]]+)(?:~([^\]]+))?\]/);
  return {answer,wrong,prompt:s.replace(whole,'_____')};
 }
 function pick(r,s,id,name,why,extra){
  const q=parse(s);
  return B.choice(id,q.prompt,q.answer,[q.wrong],why+'\n'+plain(s),{type:'grammar',lesson:r.id,name,subject:r.subject,...extra})
 }
 function questions(r){
   const {answer,prompt}=parse(r.b);
   const cue=answer.length<3?'Erreparatu ikurrari edo amaierari.':answer.replace(/[\p{L}\p{N}]+/gu,w=>w[0]+'·'.repeat(w.length-1));
   return [
    pick(r,r.a,'azp.1.'+r.unit,r.title,r.desc,{help:r.desc,stageBit:1}),
    {id:'azp.2.'+r.unit,lesson:r.id,type:'grammar',stageBit:2,name:r.title+' · Oroimena',literal:true,
     prompt:'Berrosatu bigarren adibidea. Idatzi falta den zatia ereduak dakarren bezala.\n'+prompt,
     answer,why:'Gure eredua\n'+r.pair+'\n'+r.desc+'\nBeste formulazio batzuk ere egokiak izan daitezke.',
     help:cue+'\n'+r.desc}
   ]
 }
 function task(w){return pick(byUnit.get(w.unit),w.sentence,w.id,w.name,w.why,{workshop:w.num,extension:true})}
 function transform(w){
   const {answer,prompt}=parse(w.frame);
   return {id:w.id+'.2',type:'grammar',lesson:byUnit.get(w.unit).id,workshop:w.num,extension:true,name:w.name+' · Berridatzi',modelOnly:true,
     context:w.instruction,prompt:'Idatzi falta den zatia.\n'+prompt,answer,
     help:answer.replace(/[\p{L}\d]+/gu,k=>k[0]+'·'.repeat(k.length-1)),
     why:'Eredu bat\n'+plain(w.frame)+'\n'+w.note+'\nKonparatu zure bertsioa. Beste esamolde batzuk ere egokiak izan daitezke.'};
 }
 function record(q,ok){
   if(q.hari){hari.record(q,ok);return}
   if(!ok)return;
   const d=data();
   if(q.workshop){(d.lanak??={})[q.id]=1;return}
   if(!q.stageBit||!q.lesson?.startsWith('sakon-'))return;
   const steps=d.steps??={};steps[q.lesson]=(steps[q.lesson]||0)|q.stageBit;
   if(steps[q.lesson]===3)d.done[q.lesson]=today()||1
 }
 function portal(lv){
   const sub=rows.filter(r=>r.level===lv),next=sub.find(r=>flag(r)&&!done(r))||sub.find(r=>!done(r))||sub[0];
   return '<div class="sk-door">'+link('#sakon/'+lv,'<span><small>SAKONDU · '+sub.filter(done).length+' / '+sub.length+'　'+lv+'</small><b>Azpiatalak</b></span>'+I('arrow',19),'sk-gate')+
    see(next,next.title,'sk-continue')+link('#koadernoak','<span><small>B2 ＋ C1 · 8 LANTEGI</small><b>Lan-koadernoak</b></span>'+I('arrow',19),'sk-gate')+'</div>'
 }
 const label=(title,no)=>'<span class="sk-no">'+esc(no)+'</span><span>'+esc(title)+'</span>';
 function branch(r){
   const a=rows.filter(t=>t.parent===r.unit);
   const work=all.filter(w=>w.unit===r.unit);
   const more=a.length?'<details class="sk-tree"><summary>Sakondu · '+a.length+' azpiatal</summary><div>'+a.map(t=>see(t,t.unit+'　'+t.title,'sk-inline')).join('')+'</div></details>':'';
   return more+(work.length?'<details class="sk-tree"><summary>Lan-koadernoan probatu</summary>'+work.map(w=>btn('sOne',label(w.name,book(w.num).lv+' · '+w.num)+I('play',15),'sk-row',w.id)).join('')+'</details>':'');
 }
 const highlighted=s=>esc(s).replace(/\[([^~\]]+)(?:~[^\]]+)?\]/g,'<mark>$1</mark>');
 const mini=(r,i)=>'<div class="sk-example"><div><small>'+['01　·　AUKERATU','02　·　GOGORATU'][i]+'</small><p>'+highlighted(i?r.b:r.a)+
    '</p></div>'+btn('sHear',I('sound',17)+' Entzun','soft tiny',r.unit+'|'+i)+'</div>';
 function article(r){
   const parent=lab.rows.find(p=>p.unit===r.parent),others=all.filter(w=>w.unit===r.unit),steps=flag(r);
   const sib=rows.filter(x=>x.parent===r.parent),i=sib.indexOf(r),next=sib[i+1]||rows[(r.idx+1)%rows.length];
   return '<div class="sk-view"><div class="sk-kicker">'+link('#sakon/'+r.subject,'§ '+r.unit+'　·　Azpiatalak','back')+'<span>'+ (done(r)?'Biak eginda':steps?'1 / 2 eginda':'0 / 2 eginda')+'</span></div>'+
     '<p class="sk-rule">'+esc(r.desc)+'</p><div class="sk-paper">'+mini(r,0)+mini(r,1)+'</div>'+
     '<div class="rail">'+btn('sStart',I('play',17)+(steps&&!done(r)?'Jarraitu':'Probatu biak'),'primary',r.unit)+btn('sBuild',I('repeat',17)+'Ordenatu','soft',r.unit)+btn('sWrite',I('edit',16)+'Nire esaldia','soft',r.unit)+'</div>'+
     '<div id="skBuild"></div><p class="meta">Lehenik, aukeratu testuinguruari dagokion forma. Gero, osatu bigarren eredua buruz. Idazlanak zure kabuz berrikusiko dituzu.</p>'+
     (others.length?'<h3>Lan-koadernoan probatu</h3>'+others.map(w=>btn('sOne',label(w.name,book(w.num).lv+' · '+w.num)+I('arrow',16),'sk-row',w.id)).join(''):'')+
     '<div class="sk-tail">'+see(parent,'Atal nagusia · '+parent.title,'sk-inline')+see(next,'Hurrengoa · '+next.title,'sk-inline')+'</div></div>'
 }
 let filter={sub:0,lv:'',q:'',limit:30,mode:'all'};
 function index(arg){
  if(/^[1-8]$/.test(arg||''))filter={...filter,sub:+arg,lv:'',q:'',limit:30,mode:'all'};
  else if(D.levels.includes(arg))filter={...filter,lv:arg,sub:0,q:'',limit:30,mode:'all'};
  show('<section class="g-wrap sk-map">'+back('lib','Gramatika')+
   '<div class="sk-top"><div><div class="eyebrow">EUSKAL GRAMATIKA OSOA　 /　 SAKONDU</div><h1>Azpiatalak</h1></div>'+link('#koadernoak','Lan-koadernoak '+I('arrow',16),'soft')+'</div>'+
   '<div class="sk-filter"><label>Bilatu<input id="skQuery" type="search" value="'+esc(filter.q)+'" placeholder="Hitz bat, adibide bat edo § zenbakia"></label>'+
   '<label>Gaia<select id="skSubject">'+subjects.map((s,i)=>'<option value="'+i+'" '+(i===filter.sub?'selected':'')+'>'+esc(s||'Gai guztiak')+'</option>').join('')+'</select></label>'+
   '<label>Egoera<select id="skState">'+[['all','Denak'],['next','Egiteko'],['due','Zalantzak'],['done','Landuta'],['pin','Gordeta']].map(([k,v])=>'<option value="'+k+'" '+(filter.mode===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label></div>'+
   '<div id="skLevels" class="sk-levels"></div><div id="skList"></div></section>');
  const bind=(id,k,n)=>document.getElementById(id).oninput=e=>{filter[k]=n?+e.target.value:e.target.value;filter.limit=30;list()};
  bind('skQuery','q');bind('skSubject','sub',true);bind('skState','mode');list()
 }
 function filtered(){
   const numeric=filter.q.trim().replace(/^§\s*/,''),ref=/^\d+(?:\.\d+)*\.?$/.test(numeric)?numeric.replace(/\.$/,''):'',bits=fold(filter.q).split(' '),due=new Set(Object.values(db.reviews||{}).filter(x=>x.errors&&x.stage===0).map(x=>x.card?.lesson));
   const test={all:()=>true,next:r=>!done(r),due:r=>due.has(r.id),done,pin:r=>data().marks[r.id]};
   return rows.filter(r=>(!filter.sub||r.subject===filter.sub)&&(!filter.lv||r.level===filter.lv)&&test[filter.mode](r)&&(ref?(r.unit===ref||r.unit.startsWith(ref+'.')):bits.every(x=>r.index.includes(x))))
 }
 function list(){
  const target=document.getElementById('skList');if(!target)return;
  const a=filtered(),n=a.filter(done).length;
  document.getElementById('skLevels').innerHTML=['',...D.levels].map(l=>'<button data-act="sLv" data-val="'+l+'" aria-pressed="'+(l===filter.lv)+'">'+(l||'Denak')+'</button>').join('');
  target.innerHTML='<div class="sk-kicker"><span aria-live="polite">'+a.length+' fitxa · '+n+' landuta</span>'+(a.length?btn('sMix',I('play',15)+'Aukeraketarekin trebatu','soft tiny'):'')+'</div>'+
   '<div class="sk-grid">'+a.slice(0,filter.limit).map(r=>link('#fitxa/'+r.id,'<small>'+r.level+'　·　§ '+r.unit+'</small><b>'+esc(r.title)+'</b><span>'+esc(r.desc)+'</span>'+(done(r)?I('ok',17):I('arrow',17)),'sk-card')).join('')+'</div>'+
   (a.length>filter.limit?btn('sMore','Gehiago ikusi','soft'):'')+(!a.length?'<p>Ez dago fitxarik iragazki horiekin.</p>'+btn('sClear','Garbitu iragazkiak'):'')
 }
 function write(r){
   const change=['','Ekarri adibidea zure herriko kartel batera.','Aldatu pertsona, gauza edo kopurua.','Aldatu lekua, hartzailea edo kopurua.','Aldatu egilea, unea edo jasotzailea.','Hautatu beste solaskide bat eta egokitu tonua.','Aldatu egoera eta gorde bi ideien arteko lotura.','Lotu bi ideia zure auzoko albiste batean.','Eman antzeko argibidea lagun bati.'][r.subject];
   produce({id:'sakon-'+r.unit,task:'note',back:'fitxa/'+r.id,title:r.title,tag:r.level+' · SAKONDU',lead:change+' Erabili «'+parse(r.b).answer+'» edo dagokion aldaera eta azaldu hautua.',text:r.desc,model:r.sample+'\n'+r.pair,checks:r.desc,criteria:['Beste testuinguru bat sortu dut','Forma egokitu dut','Aukera arrazoitu dut']})
 }
 function workshops(arg){
   const v=book(arg);
   const heading=v?back('koadernoak','Lan-koadernoak'):back('lib','Gramatika');
   const total=xs=>xs.reduce((a,w)=>a+Number(step(w,false))+Number(step(w,true)),0)+' / '+xs.length*2;
   const hero='<div class="sk-cover"><div class="eyebrow">'+(v?v.lv+'　·　'+v.num+'　 /　 '+esc(v.theme):'B2　 /　 C1　·　 HITZBIRA')+'</div><h1>'+esc(v?v.title:'Gau bat, zortzi begirada')+'</h1><p>'+esc(v?v.lead:'Kontzertua eten da. Kontatu gertatutakoa, argitu entzundakoa eta prestatu biharamuneko albistea. Hautatu lantegi bat.')+'</p>'+
   '<div class="rail">'+(v?btn('sPack',I('play',16)+'Aukeratu','primary',v.num)+btn('sTransform',I('edit',16)+'Berridatzi','soft',v.num)+btn('sMission','Idatzi','soft',v.num)+btn('sSpeak',I('mic',16)+'Ahoz eman','soft',v.num):link('#sakon','Azpiatalak'+I('arrow',16),'soft'))+'</div></div>';
   const detail=v?'<div class="sk-kicker"><b>Ariketak · '+total(v.items)+'</b>'+link('#koadernoak/'+(v.num<17?v.num+4:v.num-4),'Gaia '+(v.num<17?'C1':'B2')+' mailan','back')+'</div><p class="meta">Gai bakoitzean bi urrats dituzu. Aukeratu forma bat eta, gero, osatu beste esaldi bat laguntzarik gabe. § ikurrak gramatika fitxara eramango zaitu.</p>'+
     v.items.map(w=>'<div class="sk-line">'+btn('sOne',label(w.name,good(w)?'✓':String(w.n).padStart(2,'0'))+'<small>'+(good(w)?'2/2':step(w,false)||step(w,true)?'1/2':'0/2')+'</small>'+I('play',15),'sk-row',w.id)+
       see(byUnit.get(w.unit),'§ '+w.unit,'back')+'<small>'+w.page+'. or. '+link('#ariketak/'+w.num+'-'+w.n,'Gehiago','back')+'</small></div>').join(''):
     [13,17].map(n=>'<h2>'+book(n).lv+'</h2><div class="sk-grid">'+volumes.filter(x=>x.lv===book(n).lv).map(x=>link('#koadernoak/'+x.num,'<small>'+x.num+'　 /　 '+total(x.items)+'</small><b>'+esc(x.title)+'</b><span>'+esc(x.theme)+'</span>'+I('arrow',16),'sk-card')).join('')+'</div>').join('');
   show('<section class="g-wrap sk-map">'+heading+hero+hari.entry(v)+detail+'<p class="g-bib">Erreferentzia · Elkar, <i>Gramatika. Lan-koadernoa</i>, '+(v?v.num+'. koadernoa':'13–20')+'. Orrialdeek landutako gaiaren hasiera adierazten dute. HitzBiraren ariketa propioak dira. Zeregin irekiek eredua eta autoebaluazioa dituzte.</p></section>');
 }
 function mission(num,oral){
   const v=book(num);
   produce({id:'sakontail-'+num+(oral?'-ahoz':''),task:oral?'talk':'note',back:'koadernoak/'+v.num,title:v.title,tag:v.lv+' · '+v.theme,oral,lead:oral?'Azaldu irratian 60 segundoan. Egokitu mezua ahozko jardunera. Irakurri beheko enkargua.':v.lead,text:oral?v.lead:'Erabili lantegiko bi baliabide eta azpimarratu zuretzat zailena izan dena.',model:v.model,checks:'Konparatu zure bertsioa ereduarekin. Zer aldatuko zenuke bigarren saioan?',criteria:v.criteria})
 }

 // Rebuild the model, not an assertion that only one word order is grammatical.
 let play=null;
 function build(unit){
   const r=byUnit.get(unit),i=r.pair.split(' ').length>=3?1:0;
   const sentence=i?r.pair:r.sample,words=sentence.split(/\s+/),order=B.shuffle(words.map((_,j)=>j));
   if(order.map(j=>words[j]).join(' ')===sentence)order.push(order.shift());
   play={r,i,words,order,sentence,chosen:[],reveal:false};
   document.querySelector('.sk-paper').hidden=true;
   board();
   document.getElementById('skBuild').scrollIntoView({block:'nearest'});
 }
 function board(){
   const target=document.getElementById('skBuild');
   if(!play||!target)return;
   const {r,i,words,order,sentence,chosen,reveal}=play;
   const line=chosen.map(j=>words[j]).join(' '),full=words.length===chosen.length,ok=sentence===line;
   const result=ok?'Eredua osatu duzu!':full?'Beste ordena bat erabili duzu. Aldatu al da esanahia edo galdegaia?':'';
   target.innerHTML='<section class="sk-game"><div class="sk-kicker"><b>Berregin '+(i+1)+'. adibidea</b>'+btn('sClose',I('close',16)+' Itxi','plain tiny')+'</div>'+
    '<p class="meta">Entzun esaldia eta sakatu hitzak entzundako ordenan. Aukera bat kentzeko, sakatu berriro.</p>'+
    '<div class="sk-output" aria-label="Zure esaldia">'+(line?chosen.map(j=>btn('sTile',esc(words[j]),'sk-tile chosen',j)).join(''):'…')+'</div>'+
    '<div class="sk-bank">'+order.filter(j=>!chosen.includes(j)).map(j=>btn('sTile',esc(words[j]),'sk-tile',j)).join('')+'</div>'+
    '<div role="status">'+(full?'<strong>'+result+'</strong>':'')+((reveal||full)?'<p>'+highlighted(i?r.b:r.a)+'</p><p>'+esc(r.desc)+'</p>':'')+'</div>'+
    '<div class="rail">'+btn('sHear',I('sound',16)+'Entzun','soft tiny',r.unit+'|'+i)+btn('sBuild',I('repeat',16)+'Berriro','soft tiny',r.unit)+
    (!full&&!reveal?btn('sReveal','Eredua ikusi','plain tiny'):'')+(ok?btn('sWrite','Nire esaldia','primary tiny',r.unit):'')+'</div></section>';
 }
 function openBook(n,single,rewrite=false){
   const v=book(n),both=single?[task(single),transform(single)]:[],list=single?both.filter((q,j)=>good(single)||!step(single,j===1)):v.items.map(rewrite?transform:task);
   const a=single?list:B.select(list,list.length,db.seen);
   quiz(a,single?single.name:v.title+(rewrite?' · Berridatzi':' · Aukeratu'),{task:'grammar',return:'koadernoak/'+n,continue:!single&&!rewrite?()=>openBook(n,null,true):()=>mission(n,false)})
 }
 const actions={
   ...hari.actions,
   sHear:v=>{const [u,i]=v.split('|'),r=byUnit.get(u);speak(1,+i?r.pair:r.sample)},
   sStart:u=>{
     const r=byUnit.get(u),qs=questions(r);
     quiz(done(r)?qs:qs.filter(q=>!(flag(r)&q.stageBit)),r.title,{task:'grammar',return:'fitxa/'+r.id,continue:()=>write(r)})
   },
   sWrite:u=>write(byUnit.get(u)),sBuild:build,
   sClose:()=>{play=null;document.getElementById('skBuild').replaceChildren();document.querySelector('.sk-paper').hidden=false;document.querySelector('[data-act=sBuild]').focus()},
   sReveal:()=>{play.reveal=true;board()},
   sTile:v=>{const j=+v,x=play.chosen,k=x.indexOf(j);if(k>=0)x.splice(k,1);else x.push(j);board();
     const el=document.querySelector('.sk-bank button')||document.querySelector('.sk-game [data-act=sWrite]')||document.querySelector('.sk-output button');el?.focus({preventScroll:true})},
   sLv:v=>{filter.lv=v;filter.limit=30;list();document.querySelector('#skLevels [aria-pressed=true]')?.focus({preventScroll:true})},
   sMore:()=>{const n=filter.limit;filter.limit+=30;list();document.querySelectorAll('#skList .sk-card')[n]?.focus({preventScroll:true})},
   sClear:()=>{filter={sub:0,lv:'',q:'',limit:30,mode:'all'};index()},
   sMix:()=>{
     const mix=filtered().map(r=>{
       const qs=questions(r),failed=qs.find(q=>db.reviews?.[q.id]?.stage===0);
       return failed||qs[flag(r)===1?1:0]
     });
     quiz(B.select(mix,5,db.seen),'Azpiatalak',{task:'grammar',return:'sakon'})
   },
   sOne:id=>{const w=all.find(w=>w.id===id);openBook(w.num,w)},sPack:n=>openBook(n),sTransform:n=>openBook(n,null,true),
   sMission:n=>mission(n,false),sSpeak:n=>mission(n,true)
 };
 return {hari,rows,volumes,questions,record,task,transform,article,branch,portal,index,workshops,actions,write};
}
